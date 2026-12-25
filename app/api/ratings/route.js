import prisma from '@/lib/prisma'
import { badRequest, conflict, created, forbidden, notFound, ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'
import { createRatingSchema } from '@/lib/validators'

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const productId = searchParams.get('productId')?.trim()
        const userId = searchParams.get('userId')?.trim()

        const where = {}
        if (productId) where.productId = productId
        if (userId) where.userId = userId

        const ratings = await prisma.rating.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, image: true } },
                product: { select: { id: true, name: true, category: true } },
            },
            orderBy: { createdAt: 'desc' },
        })

        return ok({ ratings })
    } catch (error) {
        return handleApiError(error, 'GET /api/ratings')
    }
}

export async function POST(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const body = await request.json()
        const data = createRatingSchema.parse(body)

        const order = await prisma.order.findUnique({
            where: { id: data.orderId },
            include: { orderItems: true },
        })

        if (!order) return notFound('Order not found')
        if (order.userId !== user.id) return forbidden('You can only rate your own orders')
        if (order.status !== 'DELIVERED') {
            return badRequest('You can only rate products after the order is delivered')
        }

        const hasProduct = order.orderItems.some((item) => item.productId === data.productId)
        if (!hasProduct) {
            return badRequest('This product was not part of the specified order')
        }

        const existing = await prisma.rating.findUnique({
            where: {
                userId_productId_orderId: {
                    userId: user.id,
                    productId: data.productId,
                    orderId: data.orderId,
                },
            },
        })
        if (existing) {
            return conflict('You have already rated this product for this order')
        }

        const rating = await prisma.rating.create({
            data: {
                rating: data.rating,
                review: data.review,
                userId: user.id,
                productId: data.productId,
                orderId: data.orderId,
            },
            include: {
                user: { select: { id: true, name: true, image: true } },
            },
        })

        return created({ rating })
    } catch (error) {
        return handleApiError(error, 'POST /api/ratings')
    }
}
