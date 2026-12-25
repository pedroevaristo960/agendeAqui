import { NextResponse } from 'next/server'

const openApiSpec = {
    openapi: '3.0.3',
    info: {
        title: 'GoCart Multi-Vendor E-Commerce API',
        version: '1.0.0',
        description:
            'Complete REST API for GoCart: Authentication, Products, Stores, Cart, Addresses, Coupons, Orders, Ratings, File Uploads, and Admin Management.',
    },
    servers: [{ url: '/api', description: 'Next.js App Router API' }],
    components: {
        securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
            cookieAuth: { type: 'apiKey', in: 'cookie', name: 'gocart_token' },
        },
    },
    paths: {
        '/health': { get: { tags: ['System'], summary: 'Health check & DB connectivity' } },
        '/auth/register': { post: { tags: ['Auth'], summary: 'Register a new user account' } },
        '/auth/login': { post: { tags: ['Auth'], summary: 'Log in with email & password' } },
        '/auth/logout': { post: { tags: ['Auth'], summary: 'Clear session cookie' } },
        '/auth/me': { get: { tags: ['Auth'], summary: 'Get current authenticated user' } },
        '/upload': { post: { tags: ['Upload'], summary: 'Upload one or more product/store images' } },
        '/products': {
            get: { tags: ['Products'], summary: 'List products with search, category, price, sort & pagination' },
            post: { tags: ['Products'], summary: 'Create a product (Approved Seller)' },
        },
        '/products/{productId}': {
            get: { tags: ['Products'], summary: 'Get product details with store & ratings' },
            patch: { tags: ['Products'], summary: 'Update product or toggle inStock (Seller)' },
            delete: { tags: ['Products'], summary: 'Delete product (Seller)' },
        },
        '/stores': {
            get: { tags: ['Stores'], summary: 'List active approved stores' },
            post: { tags: ['Stores'], summary: 'Submit a new store application' },
        },
        '/stores/me': { get: { tags: ['Stores'], summary: 'Get current user store application status' } },
        '/stores/{username}': { get: { tags: ['Stores'], summary: 'Get public store profile & products' } },
        '/stores/dashboard': { get: { tags: ['Seller'], summary: 'Get seller dashboard metrics & ratings' } },
        '/stores/orders': { get: { tags: ['Seller'], summary: 'List orders for seller store' } },
        '/stores/orders/{orderId}': { patch: { tags: ['Seller'], summary: 'Update order status' } },
        '/cart': {
            get: { tags: ['Cart'], summary: 'Get persisted user cart' },
            put: { tags: ['Cart'], summary: 'Sync user cart items' },
        },
        '/addresses': {
            get: { tags: ['Addresses'], summary: 'List user shipping addresses' },
            post: { tags: ['Addresses'], summary: 'Create a shipping address' },
        },
        '/addresses/{addressId}': { delete: { tags: ['Addresses'], summary: 'Delete a shipping address' } },
        '/coupons': { get: { tags: ['Coupons'], summary: 'List public active coupons' } },
        '/coupons/validate': { post: { tags: ['Coupons'], summary: 'Validate a coupon code' } },
        '/orders': {
            get: { tags: ['Orders'], summary: 'List authenticated user orders' },
            post: { tags: ['Orders'], summary: 'Place order(s) from cart items' },
        },
        '/orders/{orderId}': { get: { tags: ['Orders'], summary: 'Get order details' } },
        '/ratings': {
            get: { tags: ['Ratings'], summary: 'List ratings (filterable by productId/userId)' },
            post: { tags: ['Ratings'], summary: 'Rate a delivered product' },
        },
        '/admin/dashboard': { get: { tags: ['Admin'], summary: 'Get platform-wide analytics' } },
        '/admin/stores': { get: { tags: ['Admin'], summary: 'List all stores (filterable by status)' } },
        '/admin/stores/{storeId}': { patch: { tags: ['Admin'], summary: 'Approve, reject, or toggle store active state' } },
        '/admin/coupons': {
            get: { tags: ['Admin'], summary: 'List all coupons' },
            post: { tags: ['Admin'], summary: 'Create a new coupon' },
        },
        '/admin/coupons/{code}': { delete: { tags: ['Admin'], summary: 'Delete a coupon' } },
    },
}

export async function GET() {
    return NextResponse.json(openApiSpec)
}
