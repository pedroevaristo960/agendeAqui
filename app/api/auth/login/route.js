import prisma from '@/lib/prisma'
import { ok, unauthorized, handleApiError } from '@/lib/api-response'
import { attachSessionCookie, signToken, verifyPassword } from '@/lib/auth'
import { loginSchema } from '@/lib/validators'

export async function POST(request) {
    try {
        const body = await request.json()
        const data = loginSchema.parse(body)

        const user = await prisma.user.findUnique({
            where: { email: data.email },
            include: {
                store: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        status: true,
                        isActive: true,
                        logo: true,
                    },
                },
            },
        })

        if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
            return unauthorized('Invalid email or password')
        }

        const safeUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            image: user.image,
            cart: user.cart,
            store: user.store,
        }

        const token = await signToken({ sub: user.id, role: user.role, email: user.email })
        const response = ok({ user: safeUser, token })
        return attachSessionCookie(response, token)
    } catch (error) {
        return handleApiError(error, 'POST /api/auth/login')
    }
}
