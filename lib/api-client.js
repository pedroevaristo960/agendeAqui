export async function apiFetch(url, options = {}) {
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData

    const headers = {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(options.headers || {}),
    }

    const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        const message = data?.error || `Request failed with status ${response.status}`
        const err = new Error(message)
        err.status = response.status
        err.details = data?.details
        throw err
    }

    return data
}
