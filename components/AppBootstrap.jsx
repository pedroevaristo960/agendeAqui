'use client'
import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { apiFetch } from '@/lib/api-client'
import { setUser, clearUser } from '@/lib/features/auth/authSlice'
import { setProduct } from '@/lib/features/product/productSlice'
import { setCart } from '@/lib/features/cart/cartSlice'
import { setAddresses } from '@/lib/features/address/addressSlice'
import { setRatings } from '@/lib/features/rating/ratingSlice'

export default function AppBootstrap() {
    const dispatch = useDispatch()
    const user = useSelector((state) => state.auth.user)
    const cartItems = useSelector((state) => state.cart.cartItems)
    const hydratedCartRef = useRef(false)

    // Initial load: products + current user session
    useEffect(() => {
        let active = true

        const bootstrap = async () => {
            try {
                const [prodRes, meRes] = await Promise.allSettled([
                    apiFetch('/api/products?limit=100'),
                    apiFetch('/api/auth/me'),
                ])

                if (!active) return

                if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value?.products) && prodRes.value.products.length > 0) {
                    dispatch(setProduct(prodRes.value.products))
                }

                if (meRes.status === 'fulfilled' && meRes.value?.user) {
                    const currentUser = meRes.value.user
                    dispatch(setUser(currentUser))
                    if (currentUser.cart && typeof currentUser.cart === 'object') {
                        dispatch(setCart(currentUser.cart))
                    }
                    hydratedCartRef.current = true
                } else {
                    dispatch(clearUser())
                }
            } catch {
                if (active) dispatch(clearUser())
            }
        }

        bootstrap()
        return () => {
            active = false
        }
    }, [dispatch])

    // When user logs in, load their addresses, ratings, and cart
    useEffect(() => {
        if (!user) {
            hydratedCartRef.current = false
            return
        }

        let active = true
        const loadUserData = async () => {
            const [addrRes, ratingRes] = await Promise.allSettled([
                apiFetch('/api/addresses'),
                apiFetch(`/api/ratings?userId=${encodeURIComponent(user.id)}`),
            ])

            if (!active) return

            if (addrRes.status === 'fulfilled') {
                dispatch(setAddresses(addrRes.value.addresses || []))
            }
            if (ratingRes.status === 'fulfilled') {
                dispatch(setRatings(ratingRes.value.ratings || []))
            }
            hydratedCartRef.current = true
        }

        loadUserData()
        return () => {
            active = false
        }
    }, [user, dispatch])

    // Sync cart changes to API when authenticated
    useEffect(() => {
        if (!user || !hydratedCartRef.current) return

        const timer = setTimeout(() => {
            apiFetch('/api/cart', {
                method: 'PUT',
                body: JSON.stringify({ cartItems }),
            }).catch(() => {})
        }, 300)

        return () => clearTimeout(timer)
    }, [cartItems, user])

    return null
}
