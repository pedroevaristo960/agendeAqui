import prisma from '@/lib/prisma'
import { ok, handleApiError } from '@/lib/api-response'

export async function GET() {
    try {
        const coupons = await prisma.coupon.findMany({
            where: {
                isPublic: true,
                expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: 'desc' },
        })
        return ok({ coupons })
    } catch (error) {
        return handleApiError(error, 'GET /api/coupons')
    }
}
