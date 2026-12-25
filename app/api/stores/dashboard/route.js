import prisma from '@/lib/prisma'
import { ok, handleApiError } from '@/lib/api-response'
import { requireSeller } from '@/lib/auth'

export async function GET(request) {
    try {
        const { store, error } = await requireSeller(request)
        if (error) return error

        const [products, orders, ratings] = await Promise.all([
            prisma.product.findMany({
                where: { storeId: store.id },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.order.findMany({
                where: { storeId: store.id },
                select: { id: true, total: true },
            }),
            prisma.rating.findMany({
                where: { product: { storeId: store.id } },
                include: {
                    user: { select: { id: true, name: true, image: true } },
                    product: { select: { id: true, name: true, category: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
        ])

        const totalEarnings = orders.reduce((sum, o) => sum + o.total, 0)

        return ok({
            store,
            products,
            dashboardData: {
                totalProducts: products.length,
                totalEarnings: Number(totalEarnings.toFixed(2)),
                totalOrders: orders.length,
                ratings,
            },
        })
    } catch (error) {
        return handleApiError(error, 'GET /api/stores/dashboard')
    }
}
