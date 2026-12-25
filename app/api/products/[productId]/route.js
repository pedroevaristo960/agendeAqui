import prisma from '@/lib/prisma'
import { forbidden, notFound, ok, handleApiError } from '@/lib/api-response'
import { requireSeller } from '@/lib/auth'
import { updateProductSchema } from '@/lib/validators'

export async function GET(request, { params }) {
    try {
        const { productId } = await params
        const product = await prisma.product.findUnique({
            where: { id: productId },
            include: {
                store: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        logo: true,
                        description: true,
                        isActive: true,
                    },
                },
                rating: {
                    include: {
                        user: { select: { id: true, name: true, image: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        })

        if (!product) {
            return notFound('Product not found')
        }

        return ok({ product })
    } catch (error) {
        return handleApiError(error, 'GET /api/products/[productId]')
    }
}

export async function PATCH(request, { params }) {
    try {
        const { store, error } = await requireSeller(request)
        if (error) return error

        const { productId } = await params
        const existing = await prisma.product.findUnique({ where: { id: productId } })
        if (!existing) return notFound('Product not found')
        if (existing.storeId !== store.id) return forbidden('You do not own this product')

        const body = await request.json()
        const data = updateProductSchema.parse(body)

        const product = await prisma.product.update({
            where: { id: productId },
            data,
            include: {
                store: { select: { id: true, name: true, username: true, logo: true } },
                rating: true,
            },
        })

        return ok({ product })
    } catch (error) {
        return handleApiError(error, 'PATCH /api/products/[productId]')
    }
}

export async function DELETE(request, { params }) {
    try {
        const { store, error } = await requireSeller(request)
        if (error) return error

        const { productId } = await params
        const existing = await prisma.product.findUnique({ where: { id: productId } })
        if (!existing) return notFound('Product not found')
        if (existing.storeId !== store.id) return forbidden('You do not own this product')

        await prisma.product.delete({ where: { id: productId } })

        return ok({ message: 'Product deleted successfully' })
    } catch (error) {
        return handleApiError(error, 'DELETE /api/products/[productId]')
    }
}
