import prisma from '@/lib/prisma'
import { forbidden, notFound, ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'

export async function DELETE(request, { params }) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const { addressId } = await params
        const existing = await prisma.address.findUnique({ where: { id: addressId } })
        if (!existing) return notFound('Address not found')
        if (existing.userId !== user.id) return forbidden('You do not own this address')

        await prisma.address.delete({ where: { id: addressId } })
        return ok({ message: 'Address deleted successfully' })
    } catch (error) {
        return handleApiError(error, 'DELETE /api/addresses/[addressId]')
    }
}
