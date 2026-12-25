import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

const ALLOWED_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
])

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export async function saveUploadedImage(file, folder = 'general') {
    if (!file || typeof file === 'string') {
        throw new Error('Invalid file upload')
    }

    if (!ALLOWED_TYPES.has(file.type)) {
        throw new Error(`Unsupported file type: ${file.type}. Allowed: JPEG, PNG, WEBP, GIF, SVG`)
    }

    if (file.size > MAX_FILE_SIZE) {
        throw new Error('File size exceeds 5MB limit')
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const extFromName = path.extname(file.name || '').toLowerCase()
    const ext = extFromName || '.png'
    const safeFolder = folder.replace(/[^a-z0-9_-]/gi, '') || 'general'
    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeFolder)
    await mkdir(uploadDir, { recursive: true })
    await writeFile(path.join(uploadDir, filename), buffer)

    return `/uploads/${safeFolder}/${filename}`
}
