'use client'
import StoreInfo from "@/components/admin/StoreInfo"
import Loading from "@/components/Loading"
import { apiFetch } from "@/lib/api-client"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

export default function AdminStores() {
    const [stores, setStores] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchStores = async () => {
        try {
            const data = await apiFetch('/api/admin/stores?status=approved')
            setStores(data.stores || [])
        } catch (err) {
            toast.error(err.message || 'Failed to load stores')
        } finally {
            setLoading(false)
        }
    }

    const toggleIsActive = async (storeId) => {
        const target = stores.find((s) => s.id === storeId)
        if (!target) return
        const data = await apiFetch(`/api/admin/stores/${storeId}`, {
            method: 'PATCH',
            body: JSON.stringify({ isActive: !target.isActive }),
        })
        setStores((prev) => prev.map((s) => (s.id === storeId ? data.store : s)))
        return 'Store status updated!'
    }

    useEffect(() => {
        fetchStores()
    }, [])

    return !loading ? (
        <div className="text-slate-500 mb-28">
            <h1 className="text-2xl">Live <span className="text-slate-800 font-medium">Stores</span></h1>

            {stores.length ? (
                <div className="flex flex-col gap-4 mt-4">
                    {stores.map((store) => (
                        <div key={store.id} className="bg-white border border-slate-200 rounded-lg shadow-sm p-6 flex max-md:flex-col gap-4 md:items-end max-w-4xl" >
                            <StoreInfo store={store} />

                            <div className="flex items-center gap-3 pt-2 flex-wrap">
                                <p>Active</p>
                                <label className="relative inline-flex items-center cursor-pointer text-gray-900">
                                    <input type="checkbox" className="sr-only peer" onChange={() => toast.promise(toggleIsActive(store.id), { loading: "Updating data...", success: (m) => m, error: (e) => e.message })} checked={store.isActive} />
                                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                    <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex items-center justify-center h-80">
                    <h1 className="text-3xl text-slate-400 font-medium">No stores Available</h1>
                </div>
            )}
        </div>
    ) : <Loading />
}
