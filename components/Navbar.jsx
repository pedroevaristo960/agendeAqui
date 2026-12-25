'use client'
import { LogOut, Package, Search, ShoppingCart, Store, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import AuthModal from "./AuthModal";
import { apiFetch } from "@/lib/api-client";
import { clearUser } from "@/lib/features/auth/authSlice";
import { clearCart } from "@/lib/features/cart/cartSlice";

const Navbar = () => {
    const router = useRouter();
    const dispatch = useDispatch();

    const [search, setSearch] = useState('')
    const [showAuthModal, setShowAuthModal] = useState(false)
    const cartCount = useSelector(state => state.cart.total)
    const user = useSelector(state => state.auth.user)

    const handleSearch = (e) => {
        e.preventDefault()
        router.push(`/shop?search=${encodeURIComponent(search)}`)
    }

    const handleLogout = async () => {
        try {
            await apiFetch('/api/auth/logout', { method: 'POST' })
            dispatch(clearUser())
            dispatch(clearCart())
            toast.success('Logged out')
            router.push('/')
        } catch (err) {
            toast.error(err.message || 'Logout failed')
        }
    }

    return (
        <nav className="relative bg-white">
            <div className="mx-6">
                <div className="flex items-center justify-between max-w-7xl mx-auto py-4 transition-all">

                    <Link href="/" className="relative text-4xl font-semibold text-slate-700">
                        <span className="text-green-600">go</span>cart<span className="text-green-600 text-5xl leading-0">.</span>
                        <span className="absolute text-xs font-semibold -top-1 -right-8 px-3 p-0.5 rounded-full flex items-center gap-2 text-white bg-green-500">
                            plus
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden sm:flex items-center gap-4 lg:gap-8 text-slate-600">
                        <Link href="/">Home</Link>
                        <Link href="/shop">Shop</Link>
                        {user && <Link href="/orders" className="flex items-center gap-1"><Package size={16} /> Orders</Link>}
                        {user?.store?.status === 'approved' && (
                            <Link href="/store" className="flex items-center gap-1 text-green-600 font-medium"><Store size={16} /> Store</Link>
                        )}
                        {user?.role === 'ADMIN' && (
                            <Link href="/admin" className="flex items-center gap-1 text-indigo-600 font-medium"><ShieldCheck size={16} /> Admin</Link>
                        )}

                        <form onSubmit={handleSearch} className="hidden xl:flex items-center w-xs text-sm gap-2 bg-slate-100 px-4 py-3 rounded-full">
                            <Search size={18} className="text-slate-600" />
                            <input className="w-full bg-transparent outline-none placeholder-slate-600" type="text" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} required />
                        </form>

                        <Link href="/cart" className="relative flex items-center gap-2 text-slate-600">
                            <ShoppingCart size={18} />
                            Cart
                            <span className="absolute -top-1 left-3 text-[8px] text-white bg-slate-600 size-3.5 rounded-full flex items-center justify-center">{cartCount}</span>
                        </Link>

                        {user ? (
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-slate-700">{user.name.split(' ')[0]}</span>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    title="Logout"
                                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-full transition"
                                >
                                    <LogOut size={18} />
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowAuthModal(true)}
                                className="px-8 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-full"
                            >
                                Login
                            </button>
                        )}

                    </div>

                    {/* Mobile User Button */}
                    <div className="sm:hidden flex items-center gap-3">
                        <Link href="/cart" className="relative text-slate-600">
                            <ShoppingCart size={20} />
                            <span className="absolute -top-1.5 -right-2 text-[9px] text-white bg-slate-600 size-4 rounded-full flex items-center justify-center">{cartCount}</span>
                        </Link>
                        {user ? (
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="px-4 py-1.5 bg-slate-100 text-slate-700 text-sm rounded-full"
                            >
                                Logout
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowAuthModal(true)}
                                className="px-7 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-sm transition text-white rounded-full"
                            >
                                Login
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <hr className="border-gray-300" />
            {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
        </nav>
    )
}

export default Navbar
