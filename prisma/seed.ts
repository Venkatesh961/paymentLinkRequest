import { PrismaClient, UserRole, Currency, PaymentRequestStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Starting database seed...')

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin@123', 10)
    const admin = await prisma.user.upsert({
        where: { email: 'admin@payoneer-app.com' },
        update: {},
        create: {
            email: 'admin@payoneer-app.com',
            password: adminPassword,
            name: 'Admin User',
            role: UserRole.OWNER,
        },
    })
    console.log('✅ Created admin user:', admin.email)

    // Create admin wallet
    const adminWallet = await prisma.wallet.upsert({
        where: { userId: admin.id },
        update: {},
        create: {
            userId: admin.id,
        },
    })
    console.log('✅ Created admin wallet')

    // Create co-worker user
    const coworkerPassword = await bcrypt.hash('Coworker@123', 10)
    const coworker = await prisma.user.upsert({
        where: { email: 'coworker@payoneer-app.com' },
        update: {},
        create: {
            email: 'coworker@payoneer-app.com',
            password: coworkerPassword,
            name: 'John Doe',
            role: UserRole.COWORKER,
        },
    })
    console.log('✅ Created co-worker user:', coworker.email)

    // Create co-worker wallet
    const coworkerWallet = await prisma.wallet.upsert({
        where: { userId: coworker.id },
        update: {},
        create: {
            userId: coworker.id,
        },
    })
    console.log('✅ Created co-worker wallet')

    // Create sample payment requests
    const request1 = await prisma.paymentRequest.create({
        data: {
            clientName: 'Acme Corporation',
            description: 'Web development services for Q1 2024',
            currency: Currency.USD,
            amount: 5000.00,
            status: PaymentRequestStatus.COMPLETED,
            payoneerPaymentLink: 'https://payoneer.com/pay/sample-link-1',
            createdById: coworker.id,
        },
    })

    // Create wallet transaction for completed request
    await prisma.walletTransaction.create({
        data: {
            amount: 5000.00,
            currency: Currency.USD,
            paymentRequestId: request1.id,
            walletId: adminWallet.id,
        },
    })
    console.log('✅ Created completed payment request with transaction')

    await prisma.paymentRequest.create({
        data: {
            clientName: 'TechStart Ltd',
            description: 'Mobile app development',
            currency: Currency.EUR,
            amount: 3500.00,
            status: PaymentRequestStatus.LINK_GENERATED,
            payoneerPaymentLink: 'https://payoneer.com/pay/sample-link-2',
            createdById: coworker.id,
        },
    })
    console.log('✅ Created payment request with generated link')

    await prisma.paymentRequest.create({
        data: {
            clientName: 'Global Services UK',
            description: 'Consulting services',
            currency: Currency.GBP,
            amount: 2000.00,
            status: PaymentRequestStatus.PENDING,
            createdById: coworker.id,
        },
    })
    console.log('✅ Created pending payment request')

    await prisma.paymentRequest.create({
        data: {
            clientName: 'StartupXYZ',
            description: 'Logo design and branding',
            currency: Currency.USD,
            status: PaymentRequestStatus.PENDING,
            createdById: coworker.id,
        },
    })
    console.log('✅ Created pending payment request (no amount)')

    console.log('🎉 Database seed completed successfully!')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error('❌ Seed error:', e)
        await prisma.$disconnect()
        process.exit(1)
    })
