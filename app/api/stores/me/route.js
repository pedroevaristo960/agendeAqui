import prisma from '@/lib/prisma'
import { ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'

export async function GET(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const store = await prisma.store.findUnique({
            where: { userId: user.id },
        })

        return ok({ store })
    } catch (error) {
        return handleApiError(error, 'GET /api/stores/me')
    }
}
