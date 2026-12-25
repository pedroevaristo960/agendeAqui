'use client'
import { useState } from 'react'
import { XIcon } from 'lucide-react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { apiFetch } from '@/lib/api-client'
import { setUser } from '@/lib/features/auth/authSlice'
import { setCart } from '@/lib/features/cart/cartSlice'

export default function AuthModal({ onClose }) {
    const dispatch = useDispatch()
    const [mode, setMode] = useState('login')
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({ name: '', email: '', password: '' })

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
            const payload =
                mode === 'login'
                    ? { email: form.email, password: form.password }
                    : { name: form.name, email: form.email, password: form.password }

            const data = await apiFetch(endpoint, {
                method: 'POST',
                body: JSON.stringify(payload),
            })

            dispatch(setUser(data.user))
            if (data.user?.cart && typeof data.user.cart === 'object') {
                dispatch(setCart(data.user.cart))
            }
            toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!')
            onClose()
        } catch (err) {
            toast.error(err.message || 'Authentication failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative text-slate-700"
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
                >
                    <XIcon size={20} />
                </button>

                <h2 className="text-2xl font-semibold text-slate-800">
                    {mode === 'login' ? 'Sign in to GoCart' : 'Create your account'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                    {mode === 'login'
                        ? 'Access your orders, cart, and store dashboard'
                        : 'Join GoCart to shop or open your own store'}
                </p>

                <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 text-sm">
                    {mode === 'register' && (
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Full Name"
                            required
                            className="p-2.5 px-3.5 border border-slate-200 rounded-md outline-slate-400"
                        />
                    )}
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Email address"
                        required
                        className="p-2.5 px-3.5 border border-slate-200 rounded-md outline-slate-400"
                    />
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Password (min. 6 characters)"
                        required
                        minLength={6}
                        className="p-2.5 px-3.5 border border-slate-200 rounded-md outline-slate-400"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-60 text-white py-2.5 rounded-md font-medium transition"
                    >
                        {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
                    </button>
                </form>

                <p className="text-xs text-center text-slate-500 mt-4">
                    {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                    <button
                        type="button"
                        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                        className="text-indigo-600 font-medium hover:underline"
                    >
                        {mode === 'login' ? 'Register' : 'Login'}
                    </button>
                </p>
            </div>
        </div>
    )
}
