import prisma from '@/lib/prisma'
import { forbidden, notFound, ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'

export async function GET(request, { params }) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const { orderId } = await params
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                user: { select: { id: true, name: true, email: true, image: true } },
                address: true,
                store: { select: { id: true, name: true, username: true, logo: true } },
                orderItems: { include: { product: true } },
            },
        })

        if (!order) return notFound('Order not found')

        const isOwner = order.userId === user.id
        const isSeller = user.store?.id === order.storeId
        const isAdmin = user.role === 'ADMIN'

        if (!isOwner && !isSeller && !isAdmin) {
            return forbidden('You do not have access to this order')
        }

        return ok({ order })
    } catch (error) {
        return handleApiError(error, 'GET /api/orders/[orderId]')
    }
}
