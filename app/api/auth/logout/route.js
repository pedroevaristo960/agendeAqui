import { ok } from '@/lib/api-response'
import { clearSessionCookie } from '@/lib/auth'

export async function POST() {
    const response = ok({ message: 'Logged out successfully' })
    return clearSessionCookie(response)
}
