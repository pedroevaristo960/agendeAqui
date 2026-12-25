import prisma from '@/lib/prisma'
import { created, ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'
import { createAddressSchema } from '@/lib/validators'

export async function GET(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const addresses = await prisma.address.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'desc' },
        })

        return ok({ addresses })
    } catch (error) {
        return handleApiError(error, 'GET /api/addresses')
    }
}

export async function POST(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const body = await request.json()
        const data = createAddressSchema.parse(body)

        const address = await prisma.address.create({
            data: {
                ...data,
                userId: user.id,
            },
        })

        return created({ address })
    } catch (error) {
        return handleApiError(error, 'POST /api/addresses')
    }
}
