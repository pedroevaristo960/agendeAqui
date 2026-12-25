import prisma from '@/lib/prisma'
import { badRequest, notFound, ok, handleApiError } from '@/lib/api-response'
import { requireAdmin } from '@/lib/auth'

export async function PATCH(request, { params }) {
    try {
        const { error } = await requireAdmin(request)
        if (error) return error

        const { storeId } = await params
        const existing = await prisma.store.findUnique({ where: { id: storeId } })
        if (!existing) return notFound('Store not found')

        const body = await request.json()
        const updateData = {}

        if (body.status !== undefined) {
            if (!['pending', 'approved', 'rejected'].includes(body.status)) {
                return badRequest('Invalid status. Must be pending, approved, or rejected')
            }
            updateData.status = body.status
            if (body.status === 'approved' && body.isActive === undefined) {
                updateData.isActive = true
            }
            if (body.status === 'rejected' && body.isActive === undefined) {
                updateData.isActive = false
            }
        }

        if (typeof body.isActive === 'boolean') {
            updateData.isActive = body.isActive
        }

        if (Object.keys(updateData).length === 0) {
            return badRequest('No valid fields provided for update')
        }

        const store = await prisma.store.update({
            where: { id: storeId },
            data: updateData,
            include: {
                user: { select: { id: true, name: true, email: true, image: true } },
            },
        })

        return ok({ store })
    } catch (error) {
        return handleApiError(error, 'PATCH /api/admin/stores/[storeId]')
    }
}
