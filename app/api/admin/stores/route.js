import prisma from '@/lib/prisma'
import { ok, handleApiError } from '@/lib/api-response'
import { requireAdmin } from '@/lib/auth'

export async function GET(request) {
    try {
        const { error } = await requireAdmin(request)
        if (error) return error

        const { searchParams } = new URL(request.url)
        const status = searchParams.get('status')?.trim()

        const where = {}
        if (status) {
            where.status = status
        }

        const stores = await prisma.store.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, email: true, image: true } },
            },
            orderBy: { createdAt: 'desc' },
        })

        return ok({ stores })
    } catch (error) {
        return handleApiError(error, 'GET /api/admin/stores')
    }
}
