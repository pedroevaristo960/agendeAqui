import prisma from '@/lib/prisma'
import { notFound, ok, handleApiError } from '@/lib/api-response'

export async function GET(request, { params }) {
    try {
        const { username } = await params

        const store = await prisma.store.findUnique({
            where: { username: username.toLowerCase() },
            include: {
                Product: {
                    where: { inStock: true },
                    include: {
                        rating: {
                            include: { user: { select: { id: true, name: true, image: true } } },
                        },
                        store: {
                            select: { id: true, name: true, username: true, logo: true },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        })

        if (!store || (!store.isActive && store.status !== 'approved')) {
            return notFound('Store not found')
        }

        const { Product: products, ...storeInfo } = store
        return ok({ store: storeInfo, products })
    } catch (error) {
        return handleApiError(error, 'GET /api/stores/[username]')
    }
}
