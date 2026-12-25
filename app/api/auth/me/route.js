import { ok, handleApiError } from '@/lib/api-response'
import { getSessionUser } from '@/lib/auth'

export async function GET(request) {
    try {
        const user = await getSessionUser(request)
        return ok({ user })
    } catch (error) {
        return handleApiError(error, 'GET /api/auth/me')
    }
}
