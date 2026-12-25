import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        total: 0,
        cartItems: {},
    },
    reducers: {
        setCart: (state, action) => {
            const cartItems = action.payload || {}
            state.cartItems = cartItems
            state.total = Object.values(cartItems).reduce((sum, qty) => sum + Number(qty || 0), 0)
        },
        addToCart: (state, action) => {
            const { productId } = action.payload
            if (state.cartItems[productId]) {
                state.cartItems[productId]++
            } else {
                state.cartItems[productId] = 1
            }
            state.total += 1
        },
        removeFromCart: (state, action) => {
            const { productId } = action.payload
            if (state.cartItems[productId]) {
                state.cartItems[productId]--
                if (state.cartItems[productId] === 0) {
                    delete state.cartItems[productId]
                }
                state.total = Math.max(0, state.total - 1)
            }
        },
        deleteItemFromCart: (state, action) => {
            const { productId } = action.payload
            state.total = Math.max(0, state.total - (state.cartItems[productId] || 0))
            delete state.cartItems[productId]
        },
        clearCart: (state) => {
            state.cartItems = {}
            state.total = 0
        },
    },
})

export const { setCart, addToCart, removeFromCart, clearCart, deleteItemFromCart } = cartSlice.actions

export default cartSlice.reducer
