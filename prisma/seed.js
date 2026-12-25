const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
    console.log('Seeding GoCart database...')

    const adminPassword = await bcrypt.hash('admin123', 10)
    const sellerPassword = await bcrypt.hash('seller123', 10)
    const userPassword = await bcrypt.hash('user123', 10)

    const admin = await prisma.user.upsert({
        where: { email: 'admin@gocart.com' },
        update: { role: 'ADMIN' },
        create: {
            id: 'user_admin_1',
            name: 'Admin GoCart',
            email: 'admin@gocart.com',
            passwordHash: adminPassword,
            role: 'ADMIN',
            image: '/assets/profile_pic1.jpg',
        },
    })

    const seller = await prisma.user.upsert({
        where: { email: 'seller@gocart.com' },
        update: {},
        create: {
            id: 'user_seller_1',
            name: 'Happy Shop Owner',
            email: 'seller@gocart.com',
            passwordHash: sellerPassword,
            role: 'USER',
            image: '/assets/profile_pic2.jpg',
        },
    })

    const buyer = await prisma.user.upsert({
        where: { email: 'buyer@gocart.com' },
        update: {},
        create: {
            id: 'user_buyer_1',
            name: 'Great Customer',
            email: 'buyer@gocart.com',
            passwordHash: userPassword,
            role: 'USER',
            image: '/assets/profile_pic3.jpg',
        },
    })

    const store = await prisma.store.upsert({
        where: { username: 'happyshop' },
        update: {},
        create: {
            id: 'store_happy_1',
            userId: seller.id,
            name: 'Happy Shop',
            username: 'happyshop',
            description: 'At Happy Shop, we believe shopping should be simple, smart, and satisfying.',
            address: '3rd Floor, Happy Shop, New Building, 123 Street, NY, USA',
            status: 'approved',
            isActive: true,
            logo: '/assets/happy_store.webp',
            email: 'happyshop@example.com',
            contact: '+1 234 567 8900',
        },
    })

    const products = [
        {
            id: 'prod_1',
            name: 'Modern Table Lamp',
            description: 'Modern table lamp with a sleek design. Perfect for any room with warm ambient lighting.',
            mrp: 40,
            price: 29,
            images: ['/assets/product_img1.png', '/assets/product_img2.png', '/assets/product_img3.png', '/assets/product_img4.png'],
            category: 'Home & Kitchen',
            inStock: true,
            storeId: store.id,
        },
        {
            id: 'prod_2',
            name: 'Smart Speaker Gray',
            description: 'Smart speaker with crisp 360-degree audio and voice assistant support.',
            mrp: 50,
            price: 29,
            images: ['/assets/product_img2.png'],
            category: 'Electronics',
            inStock: true,
            storeId: store.id,
        },
        {
            id: 'prod_3',
            name: 'Smart Watch White',
            description: 'Smart watch with fitness tracking, heart rate monitor, and long battery life.',
            mrp: 60,
            price: 29,
            images: ['/assets/product_img3.png'],
            category: 'Electronics',
            inStock: true,
            storeId: store.id,
        },
        {
            id: 'prod_4',
            name: 'Wireless Headphones',
            description: 'Wireless noise-canceling headphones with studio-grade sound quality.',
            mrp: 70,
            price: 29,
            images: ['/assets/product_img4.png'],
            category: 'Electronics',
            inStock: true,
            storeId: store.id,
        },
        {
            id: 'prod_5',
            name: 'Smart Watch Black',
            description: 'Sleek black smartwatch built for everyday productivity and workouts.',
            mrp: 49,
            price: 29,
            images: ['/assets/product_img5.png'],
            category: 'Electronics',
            inStock: true,
            storeId: store.id,
        },
        {
            id: 'prod_6',
            name: 'Security Camera',
            description: 'HD indoor/outdoor smart security camera with night vision and motion alerts.',
            mrp: 59,
            price: 29,
            images: ['/assets/product_img6.png'],
            category: 'Electronics',
            inStock: true,
            storeId: store.id,
        },
    ]

    for (const prod of products) {
        await prisma.product.upsert({
            where: { id: prod.id },
            update: {},
            create: prod,
        })
    }

    const futureDate = new Date()
    futureDate.setFullYear(futureDate.getFullYear() + 1)

    await prisma.coupon.upsert({
        where: { code: 'NEW20' },
        update: {},
        create: {
            code: 'NEW20',
            description: '20% Off for New Users',
            discount: 20,
            forNewUser: true,
            forMember: false,
            isPublic: true,
            expiresAt: futureDate,
        },
    })

    await prisma.coupon.upsert({
        where: { code: 'SAVE10' },
        update: {},
        create: {
            code: 'SAVE10',
            description: '10% Off on all orders',
            discount: 10,
            forNewUser: false,
            forMember: false,
            isPublic: true,
            expiresAt: futureDate,
        },
    })

    const address = await prisma.address.upsert({
        where: { id: 'addr_buyer_1' },
        update: {},
        create: {
            id: 'addr_buyer_1',
            userId: buyer.id,
            name: buyer.name,
            email: buyer.email,
            street: '123 Main Street',
            city: 'New York',
            state: 'NY',
            zip: '10001',
            country: 'USA',
            phone: '+1 555 010 9999',
        },
    })

    const existingOrder = await prisma.order.findUnique({ where: { id: 'order_seed_1' } })
    if (!existingOrder) {
        await prisma.order.create({
            data: {
                id: 'order_seed_1',
                total: 58,
                status: 'DELIVERED',
                userId: buyer.id,
                storeId: store.id,
                addressId: address.id,
                isPaid: true,
                paymentMethod: 'STRIPE',
                orderItems: {
                    create: [
                        { productId: 'prod_1', quantity: 1, price: 29 },
                        { productId: 'prod_2', quantity: 1, price: 29 },
                    ],
                },
            },
        })

        await prisma.rating.create({
            data: {
                rating: 5,
                review: 'Amazing quality and fast delivery! Totally worth it.',
                userId: buyer.id,
                productId: 'prod_1',
                orderId: 'order_seed_1',
            },
        })
    }

    console.log('Seed completed:', {
        admin: admin.email,
        seller: seller.email,
        buyer: buyer.email,
        store: store.username,
    })
}

main()
    .catch((err) => {
        console.error('Seed failed:', err)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
