import prisma from '@/lib/prisma'
import { ok, handleApiError } from '@/lib/api-response'
import { requireAdmin } from '@/lib/auth'

export async function GET(request) {
    try {
        const { error } = await requireAdmin(request)
        if (error) return error

        const [products, stores, allOrders] = await Promise.all([
            prisma.product.count(),
            prisma.store.count(),
            prisma.order.findMany({
                select: {
                    id: true,
                    total: true,
                    status: true,
                    createdAt: true,
                },
                orderBy: { createdAt: 'asc' },
            }),
        ])

        const revenue = Number(
            allOrders.reduce((sum, order) => sum + order.total, 0).toFixed(2)
        )

        return ok({
            dashboardData: {
                products,
                revenue,
                orders: allOrders.length,
                stores,
                allOrders,
            },
        })
    } catch (error) {
        return handleApiError(error, 'GET /api/admin/dashboard')
    }
}
