import prisma from '@/lib/prisma'
import { conflict, created, ok, handleApiError } from '@/lib/api-response'
import { requireAdmin } from '@/lib/auth'
import { createCouponSchema } from '@/lib/validators'

export async function GET(request) {
    try {
        const { error } = await requireAdmin(request)
        if (error) return error

        const coupons = await prisma.coupon.findMany({
            orderBy: { createdAt: 'desc' },
        })

        return ok({ coupons })
    } catch (error) {
        return handleApiError(error, 'GET /api/admin/coupons')
    }
}

export async function POST(request) {
    try {
        const { error } = await requireAdmin(request)
        if (error) return error

        const body = await request.json()
        const data = createCouponSchema.parse(body)

        const existing = await prisma.coupon.findUnique({ where: { code: data.code } })
        if (existing) {
            return conflict('Coupon code already exists')
        }

        const coupon = await prisma.coupon.create({ data })
        return created({ coupon })
    } catch (error) {
        return handleApiError(error, 'POST /api/admin/coupons')
    }
}
