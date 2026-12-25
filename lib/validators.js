import { z } from 'zod'

export const registerSchema = z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100),
    image: z.string().trim().optional(),
})

export const loginSchema = z.object({
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
})

export const createProductSchema = z.object({
    name: z.string().trim().min(2, 'Product name is required').max(150),
    description: z.string().trim().min(5, 'Description is required').max(4000),
    mrp: z.coerce.number().positive('MRP must be greater than 0'),
    price: z.coerce.number().positive('Price must be greater than 0'),
    category: z.string().trim().min(2, 'Category is required').max(80),
    images: z.array(z.string().trim().min(1)).min(1, 'At least one image is required').max(6),
    inStock: z.boolean().optional().default(true),
}).refine((data) => data.price <= data.mrp, {
    message: 'Offer price cannot exceed MRP',
    path: ['price'],
})

export const updateProductSchema = z.object({
    name: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().min(5).max(4000).optional(),
    mrp: z.coerce.number().positive().optional(),
    price: z.coerce.number().positive().optional(),
    category: z.string().trim().min(2).max(80).optional(),
    images: z.array(z.string().trim().min(1)).min(1).max(6).optional(),
    inStock: z.boolean().optional(),
})

export const createStoreSchema = z.object({
    name: z.string().trim().min(2, 'Store name is required').max(100),
    username: z
        .string()
        .trim()
        .toLowerCase()
        .min(3, 'Username must be at least 3 characters')
        .max(40)
        .regex(/^[a-z0-9_-]+$/, 'Username can only contain lowercase letters, numbers, - and _'),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
    email: z.string().trim().email('Valid store email is required').toLowerCase(),
    contact: z.string().trim().min(5, 'Contact number is required').max(30),
    address: z.string().trim().min(5, 'Address is required').max(300),
    logo: z.string().trim().min(1).optional(),
})

export const createAddressSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().toLowerCase(),
    street: z.string().trim().min(2).max(200),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    zip: z.string().trim().min(2).max(20),
    country: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(5).max(30),
})

export const createCouponSchema = z.object({
    code: z.string().trim().toUpperCase().min(2).max(30),
    description: z.string().trim().min(2).max(200),
    discount: z.coerce.number().min(1).max(100),
    forNewUser: z.boolean().optional().default(false),
    forMember: z.boolean().optional().default(false),
    isPublic: z.boolean().optional().default(false),
    expiresAt: z.coerce.date(),
})

export const createOrderSchema = z.object({
    addressId: z.string().trim().min(1, 'Shipping address is required'),
    paymentMethod: z.enum(['COD', 'STRIPE']),
    couponCode: z.string().trim().toUpperCase().optional().nullable(),
    items: z
        .array(
            z.object({
                productId: z.string().trim().min(1),
                quantity: z.coerce.number().int().positive().max(100),
            })
        )
        .min(1, 'Order must contain at least one item'),
})

export const updateOrderStatusSchema = z.object({
    status: z.enum(['ORDER_PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED']),
})

export const createRatingSchema = z.object({
    orderId: z.string().trim().min(1),
    productId: z.string().trim().min(1),
    rating: z.coerce.number().int().min(1).max(5),
    review: z.string().trim().min(3, 'Review must be at least 3 characters').max(1000),
})

export const updateCartSchema = z.object({
    cartItems: z.record(z.string(), z.coerce.number().int().nonnegative()),
})
