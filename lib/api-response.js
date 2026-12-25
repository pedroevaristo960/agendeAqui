import { NextResponse } from 'next/server'
import { ZodError } from 'zod'

export function ok(data, status = 200) {
    return NextResponse.json({ success: true, ...data }, { status })
}

export function created(data) {
    return ok(data, 201)
}

export function errorResponse(message, status = 400, details = undefined) {
    const body = { success: false, error: message }
    if (details !== undefined) {
        body.details = details
    }
    return NextResponse.json(body, { status })
}

export function badRequest(message = 'Invalid request', details) {
    return errorResponse(message, 400, details)
}

export function unauthorized(message = 'Authentication required') {
    return errorResponse(message, 401)
}

export function forbidden(message = 'You do not have permission to perform this action') {
    return errorResponse(message, 403)
}

export function notFound(message = 'Resource not found') {
    return errorResponse(message, 404)
}

export function conflict(message = 'Resource already exists') {
    return errorResponse(message, 409)
}

export function handleApiError(error, context = 'API') {
    if (error instanceof ZodError) {
        return badRequest('Validation failed', error.flatten().fieldErrors)
    }

    if (error?.code === 'P2002') {
        const target = Array.isArray(error.meta?.target) ? error.meta.target.join(', ') : 'field'
        return conflict(`A record with this ${target} already exists`)
    }

    if (error?.code === 'P2025') {
        return notFound('Requested record was not found')
    }

    if (error?.code === 'P2003') {
        return badRequest('Invalid reference to a related record')
    }

    console.error(`[${context}]`, error)
    return errorResponse(
        process.env.NODE_ENV === 'development' && error?.message
            ? error.message
            : 'Internal server error',
        500
    )
}

export function parsePagination(searchParams, defaults = { page: 1, limit: 20, maxLimit: 100 }) {
    const rawPage = Number(searchParams.get('page') || defaults.page)
    const rawLimit = Number(searchParams.get('limit') || defaults.limit)
    const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : defaults.page
    const limit = Number.isFinite(rawLimit) && rawLimit > 0
        ? Math.min(Math.floor(rawLimit), defaults.maxLimit)
        : defaults.limit
    const skip = (page - 1) * limit
    return { page, limit, skip }
}
