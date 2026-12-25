import prisma from '@/lib/prisma'
import { ok, handleApiError } from '@/lib/api-response'
import { requireSeller } from '@/lib/auth'

export async function GET(request) {
    try {
        const { store, error } = await requireSeller(request)
        if (error) return error

        const orders = await prisma.order.findMany({
            where: { storeId: store.id },
            include: {
                user: { select: { id: true, name: true, email: true, image: true } },
                address: true,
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
        return handleApiError(error, 'GET /api/stores/orders')
    }
}
