import prisma from '@/lib/prisma'
import { created, conflict, handleApiError } from '@/lib/api-response'
import { attachSessionCookie, hashPassword, signToken } from '@/lib/auth'
import { registerSchema } from '@/lib/validators'

export async function POST(request) {
    try {
        const body = await request.json()
        const data = registerSchema.parse(body)

        const existing = await prisma.user.findUnique({
            where: { email: data.email },
            select: { id: true },
        })
        if (existing) {
            return conflict('An account with this email already exists')
        }

        const isAdminEmail =
            process.env.ADMIN_EMAIL &&
            data.email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase()

        const passwordHash = await hashPassword(data.password)

        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash,
                role: isAdminEmail ? 'ADMIN' : 'USER',
                image: data.image || '/assets/profile_pic1.jpg',
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                image: true,
                cart: true,
                createdAt: true,
            },
        })

        const token = await signToken({ sub: user.id, role: user.role, email: user.email })
        const response = created({ user, token })
        return attachSessionCookie(response, token)
    } catch (error) {
        return handleApiError(error, 'POST /api/auth/register')
    }
}
