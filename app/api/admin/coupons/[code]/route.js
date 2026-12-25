import prisma from '@/lib/prisma'
import { notFound, ok, handleApiError } from '@/lib/api-response'
import { requireAdmin } from '@/lib/auth'

export async function DELETE(request, { params }) {
    try {
        const { error } = await requireAdmin(request)
        if (error) return error

        const { code } = await params
        const normalized = decodeURIComponent(code).toUpperCase()

        const existing = await prisma.coupon.findUnique({ where: { code: normalized } })
        if (!existing) return notFound('Coupon not found')

        await prisma.coupon.delete({ where: { code: normalized } })
        return ok({ message: 'Coupon deleted successfully' })
    } catch (error) {
        return handleApiError(error, 'DELETE /api/admin/coupons/[code]')
    }
}
