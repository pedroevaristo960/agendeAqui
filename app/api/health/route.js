import prisma from '@/lib/prisma'
import { ok } from '@/lib/api-response'

export async function GET() {
    let database = 'connected'
    try {
        await prisma.$queryRaw`SELECT 1`
    } catch {
        database = 'disconnected'
    }

    return ok({
        status: 'ok',
        service: 'gocart-api',
        database,
        timestamp: new Date().toISOString(),
    })
}
