import prisma from '@/lib/prisma'
import { ok, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'
import { updateCartSchema } from '@/lib/validators'

export async function GET(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const cartItems = user.cart && typeof user.cart === 'object' ? user.cart : {}
        const total = Object.values(cartItems).reduce((sum, qty) => sum + Number(qty || 0), 0)

        return ok({ cartItems, total })
    } catch (error) {
        return handleApiError(error, 'GET /api/cart')
    }
}

export async function PUT(request) {
    try {
        const { user, error } = await requireAuth(request)
        if (error) return error

        const body = await request.json()
        const { cartItems } = updateCartSchema.parse(body)

        // Remove zero-quantity entries
        const cleaned = {}
        for (const [productId, qty] of Object.entries(cartItems)) {
            if (qty > 0) cleaned[productId] = qty
        }

        await prisma.user.update({
            where: { id: user.id },
            data: { cart: cleaned },
        })

        const total = Object.values(cleaned).reduce((sum, qty) => sum + qty, 0)
        return ok({ cartItems: cleaned, total })
    } catch (error) {
        return handleApiError(error, 'PUT /api/cart')
    }
}
