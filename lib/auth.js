import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import prisma from './prisma'
import { forbidden, unauthorized } from './api-response'

export const SESSION_COOKIE_NAME = 'gocart_token'
const TOKEN_TTL = '7d'

function getJwtSecret() {
    const secret = process.env.JWT_SECRET || 'gocart-dev-secret-key-change-in-production'
    return new TextEncoder().encode(secret)
}

export async function hashPassword(password) {
    return bcrypt.hash(password, 10)
}

export async function verifyPassword(password, hash) {
    if (!hash) return false
    return bcrypt.compare(password, hash)
}

export async function signToken(payload) {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(TOKEN_TTL)
        .sign(getJwtSecret())
}

export async function verifyToken(token) {
    try {
        const { payload } = await jwtVerify(token, getJwtSecret())
        return payload
    } catch {
        return null
    }
}

export async function extractToken(request) {
    const authHeader = request?.headers?.get('authorization')
    if (authHeader?.startsWith('Bearer ')) {
        return authHeader.slice(7).trim()
    }
    const cookieStore = await cookies()
    return cookieStore.get(SESSION_COOKIE_NAME)?.value || null
}

export async function getSessionUser(request) {
    const token = await extractToken(request)
    if (!token) return null

    const payload = await verifyToken(token)
    if (!payload?.sub) return null

    const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            image: true,
            cart: true,
            createdAt: true,
            store: {
                select: {
                    id: true,
                    name: true,
                    username: true,
                    status: true,
                    isActive: true,
                    logo: true,
                    email: true,
                    contact: true,
                    address: true,
                    description: true,
                },
            },
        },
    })

    return user
}

export async function requireAuth(request) {
    const user = await getSessionUser(request)
    if (!user) {
        return { user: null, error: unauthorized('Please log in to continue') }
    }
    return { user, error: null }
}

export async function requireAdmin(request) {
    const { user, error } = await requireAuth(request)
    if (error) return { user: null, error }

    if (user.role !== 'ADMIN') {
        return { user: null, error: forbidden('Admin access required') }
    }
    return { user, error: null }
}

export async function requireSeller(request) {
    const { user, error } = await requireAuth(request)
    if (error) return { user: null, store: null, error }

    if (!user.store) {
        return { user: null, store: null, error: forbidden('You do not have a seller store') }
    }
    if (user.store.status !== 'approved' || !user.store.isActive) {
        return {
            user: null,
            store: null,
            error: forbidden('Your store must be approved and active to perform this action'),
        }
    }

    return { user, store: user.store, error: null }
}

export function attachSessionCookie(response, token) {
    response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
    })
    return response
}

export function clearSessionCookie(response) {
    response.cookies.set(SESSION_COOKIE_NAME, '', {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 0,
    })
    return response
}
