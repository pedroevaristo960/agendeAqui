import prisma from '@/lib/prisma'
import { badRequest, notFound, ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'

export async function POST(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const body = await request.json()
        const code = String(body?.code || '').trim().toUpperCase()
        if (!code) {
            return badRequest('Coupon code is required')
        }

        const coupon = await prisma.coupon.findUnique({ where: { code } })
        if (!coupon) {
            return notFound('Invalid coupon code')
        }

        if (new Date(coupon.expiresAt) <= new Date()) {
            return badRequest('This coupon has expired')
        }

        if (coupon.forNewUser) {
            const priorOrders = await prisma.order.count({ where: { userId: user.id } })
            if (priorOrders > 0) {
                return badRequest('This coupon is valid only for new users')
            }
        }

        return ok({ coupon })
    } catch (error) {
        return handleApiError(error, 'POST /api/coupons/validate')
    }
}
