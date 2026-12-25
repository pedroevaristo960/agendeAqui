import prisma from '@/lib/prisma'
import { created, ok, handleApiError, parsePagination } from '@/lib/api-response'
import { requireSeller } from '@/lib/auth'
import { createProductSchema } from '@/lib/validators'

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const search = searchParams.get('search')?.trim()
        const category = searchParams.get('category')?.trim()
        const storeId = searchParams.get('storeId')?.trim()
        const inStockParam = searchParams.get('inStock')
        const minPrice = searchParams.get('minPrice')
        const maxPrice = searchParams.get('maxPrice')
        const sort = searchParams.get('sort') || 'newest'
        const includeInactive = searchParams.get('includeInactive') === 'true'

        const { page, limit, skip } = parsePagination(searchParams, { page: 1, limit: 50, maxLimit: 100 })

        const where = {}

        if (!includeInactive) {
            where.store = { isActive: true, status: 'approved' }
        }
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
                { category: { contains: search, mode: 'insensitive' } },
            ]
        }
        if (category && category.toLowerCase() !== 'all') {
            where.category = { equals: category, mode: 'insensitive' }
        }
        if (storeId) {
            where.storeId = storeId
        }
        if (inStockParam === 'true') {
            where.inStock = true
        } else if (inStockParam === 'false') {
            where.inStock = false
        }
        if (minPrice || maxPrice) {
            where.price = {}
            if (minPrice && !Number.isNaN(Number(minPrice))) where.price.gte = Number(minPrice)
            if (maxPrice && !Number.isNaN(Number(maxPrice))) where.price.lte = Number(maxPrice)
        }

        let orderBy = { createdAt: 'desc' }
        if (sort === 'price_asc') orderBy = { price: 'asc' }
        else if (sort === 'price_desc') orderBy = { price: 'desc' }
        else if (sort === 'oldest') orderBy = { createdAt: 'asc' }

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where,
                include: {
                    store: {
                        select: { id: true, name: true, username: true, logo: true, isActive: true },
                    },
                    rating: {
                        include: {
                            user: { select: { id: true, name: true, image: true } },
                        },
                        orderBy: { createdAt: 'desc' },
                    },
                },
                orderBy,
                skip,
                take: limit,
            }),
            prisma.product.count({ where }),
        ])

        return ok({
            products,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch (error) {
        return handleApiError(error, 'GET /api/products')
    }
}

export async function POST(request) {
    try {
        const { store, error } = await requireSeller(request)
        if (error) return error

        const body = await request.json()
        const data = createProductSchema.parse(body)

        const product = await prisma.product.create({
            data: {
                ...data,
                storeId: store.id,
            },
            include: {
                store: { select: { id: true, name: true, username: true, logo: true } },
                rating: true,
            },
        })

        return created({ product })
    } catch (error) {
        return handleApiError(error, 'POST /api/products')
    }
}
