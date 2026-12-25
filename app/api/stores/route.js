import prisma from '@/lib/prisma'
import { conflict, created, ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'
import { createStoreSchema } from '@/lib/validators'

export async function GET() {
    try {
        const stores = await prisma.store.findMany({
            where: { isActive: true, status: 'approved' },
            include: {
                _count: { select: { Product: true } },
            },
            orderBy: { createdAt: 'desc' },
        })
        return ok({ stores })
    } catch (error) {
        return handleApiError(error, 'GET /api/stores')
    }
}

export async function POST(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        if (user.store) {
            return conflict(`You already have a store application (${user.store.status})`)
        }

        const body = await request.json()
        const data = createStoreSchema.parse(body)

        const existingUsername = await prisma.store.findUnique({
            where: { username: data.username },
            select: { id: true },
        })
        if (existingUsername) {
            return conflict('This store username is already taken')
        }

        const store = await prisma.store.create({
            data: {
                userId: user.id,
                name: data.name,
                username: data.username,
                description: data.description,
                email: data.email,
                contact: data.contact,
                address: data.address,
                logo: data.logo || '/assets/happy_store.webp',
                status: 'pending',
                isActive: false,
            },
        })

        return created({
            store,
            message: 'Store application submitted! Waiting for admin approval.',
        })
    } catch (error) {
        return handleApiError(error, 'POST /api/stores')
    }
}
