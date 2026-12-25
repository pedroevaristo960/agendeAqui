import { badRequest, created, handleApiError } from '@/lib/api-response'
import { requireAuth } from '@/lib/auth'
import { saveUploadedImage } from '@/lib/upload'

export async function POST(request) {
    try {
        const { error } = await requireAuth(request)
        if (error) return error

        const formData = await request.formData()
        const folder = String(formData.get('folder') || 'products')
        const files = formData.getAll('files')
        const singleFile = formData.get('file')

        const allFiles = [
            ...(singleFile ? [singleFile] : []),
            ...files,
        ].filter((f) => f && typeof f !== 'string' && f.size > 0)

        if (allFiles.length === 0) {
            return badRequest('No image files provided')
        }

        const urls = await Promise.all(
            allFiles.map((file) => saveUploadedImage(file, folder))
        )

        return created({ urls, url: urls[0] })
    } catch (error) {
        if (error?.message?.includes('Unsupported file type') || error?.message?.includes('exceeds')) {
            return badRequest(error.message)
        }
        return handleApiError(error, 'POST /api/upload')
    }
}
