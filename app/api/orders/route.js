import prisma from '@/lib/prisma'
import { badRequest, created, forbidden, notFound, ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'
import { createOrderSchema } from '@/lib/validators'

export async function GET(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const orders = await prisma.order.findMany({
            where: { userId: user.id },
            include: {
                address: true,
                store: { select: { id: true, name: true, username: true, logo: true } },
                orderItems: {
                    include: {
                        product: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        })

        return ok({ orders })
    } catch (error) {
        return handleApiError(error, 'GET /api/orders')
    }
}

export async function POST(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const body = await request.json()
        const data = createOrderSchema.parse(body)

        const address = await prisma.address.findUnique({ where: { id: data.addressId } })
        if (!address) return notFound('Shipping address not found')
        if (address.userId !== user.id) return forbidden('Invalid shipping address')

        const productIds = data.items.map((item) => item.productId)
        const products = await prisma.product.findMany({
            where: { id: { in: productIds } },
            include: { store: true },
        })

        const productMap = new Map(products.map((p) => [p.id, p]))

        for (const item of data.items) {
            const product = productMap.get(item.productId)
            if (!product) {
                return badRequest(`Product ${item.productId} not found`)
            }
            if (!product.inStock) {
                return badRequest(`Product "${product.name}" is out of stock`)
            }
            if (!product.store?.isActive || product.store?.status !== 'approved') {
                return badRequest(`Store for "${product.name}" is currently unavailable`)
            }
        }

        let coupon = null
        if (data.couponCode) {
            coupon = await prisma.coupon.findUnique({ where: { code: data.couponCode } })
            if (!coupon) return badRequest('Invalid coupon code')
            if (new Date(coupon.expiresAt) <= new Date()) {
                return badRequest('This coupon has expired')
            }
            if (coupon.forNewUser) {
                const priorOrders = await prisma.order.count({ where: { userId: user.id } })
                if (priorOrders > 0) {
                    return badRequest('This coupon is valid only for new users')
                }
            }
        }

        // Group items by storeId (multi-vendor order splitting)
        const itemsByStore = new Map()
        for (const item of data.items) {
            const product = productMap.get(item.productId)
            const list = itemsByStore.get(product.storeId) || []
            list.push({ product, quantity: item.quantity })
            itemsByStore.set(product.storeId, list)
        }

        const createdOrders = await prisma.$transaction(async (tx) => {
            const orders = []
            for (const [storeId, storeItems] of itemsByStore.entries()) {
                const subtotal = storeItems.reduce(
                    (sum, entry) => sum + entry.product.price * entry.quantity,
                    0
                )
                const discountAmount = coupon ? (subtotal * coupon.discount) / 100 : 0
                const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2))

                const order = await tx.order.create({
                    data: {
                        userId: user.id,
                        storeId,
                        addressId: address.id,
                        total,
                        paymentMethod: data.paymentMethod,
                        isPaid: data.paymentMethod === 'STRIPE',
                        isCouponUsed: Boolean(coupon),
                        coupon: coupon
                            ? {
                                  code: coupon.code,
                                  description: coupon.description,
                                  discount: coupon.discount,
                              }
                            : {},
                        orderItems: {
                            create: storeItems.map((entry) => ({
                                productId: entry.product.id,
                                quantity: entry.quantity,
                                price: entry.product.price,
                            })),
                        },
                    },
                    include: {
                        address: true,
                        store: { select: { id: true, name: true, username: true } },
                        orderItems: { include: { product: true } },
                    },
                })
                orders.push(order)
            }

            // Clear user's persisted cart after successful order
            await tx.user.update({
                where: { id: user.id },
                data: { cart: {} },
            })

            return orders
        })

        return created({
            orders: createdOrders,
            message: 'Order placed successfully',
        })
    } catch (error) {
        return handleApiError(error, 'POST /api/orders')
    }
}
