import prisma from '@/lib/prisma'
import { forbidden, notFound, ok, handleApiError } from '@/lib/api-response'
import { requireSeller } from '@/lib/auth'
import { updateOrderStatusSchema } from '@/lib/validators'

export async function PATCH(request, { params }) {
    try {
        const { store, error } = await requireSeller(request)
        if (error) return error

        const { orderId } = await params
        const existing = await prisma.order.findUnique({ where: { id: orderId } })
        if (!existing) return notFound('Order not found')
        if (existing.storeId !== store.id) return forbidden('You do not own this order')

        const body = await request.json()
        const { status } = updateOrderStatusSchema.parse(body)

        const order = await prisma.order.update({
            where: { id: orderId },
            data: {
                status,
                ...(status === 'DELIVERED' && existing.paymentMethod === 'COD' ? { isPaid: true } : {}),
            },
        })

        return ok({ order })
    } catch (error) {
        return handleApiError(error, 'PATCH /api/stores/orders/[orderId]')
    }
}
