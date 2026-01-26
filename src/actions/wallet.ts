'use server'

import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { Currency } from '@prisma/client'

interface BalanceByCurrency {
    currency: Currency
    balance: number
}

export async function getWalletBalance() {
    try {
        const session = await auth()

        if (!session?.user || session.user.role !== 'OWNER') {
            return { success: false, error: 'Only owners can view wallet balance' }
        }

        const wallet = await prisma.wallet.findUnique({
            where: { userId: session.user.id },
            include: {
                transactions: {
                    select: {
                        amount: true,
                        currency: true,
                    },
                },
            },
        })

        if (!wallet) {
            return { success: false, error: 'Wallet not found' }
        }

        // Calculate balance by currency
        const balanceMap = new Map<Currency, number>()

        // Initialize with 0 for all currencies
        balanceMap.set(Currency.USD, 0)
        balanceMap.set(Currency.GBP, 0)
        balanceMap.set(Currency.EUR, 0)

        // Sum up transactions by currency
        wallet.transactions.forEach((transaction) => {
            const currentBalance = balanceMap.get(transaction.currency) || 0
            const amount = typeof transaction.amount === 'number'
                ? transaction.amount
                : parseFloat(transaction.amount.toString())
            balanceMap.set(transaction.currency, currentBalance + amount)
        })

        // Convert to array
        const balances: BalanceByCurrency[] = Array.from(balanceMap.entries()).map(
            ([currency, balance]) => ({
                currency,
                balance,
            })
        )

        return {
            success: true,
            data: {
                balances,
                totalTransactions: wallet.transactions.length,
            },
        }
    } catch (error) {
        console.error('Error fetching wallet balance:', error)
        return { success: false, error: 'Failed to fetch wallet balance' }
    }
}

export async function getWalletTransactions(limit: number = 10, offset: number = 0) {
    try {
        const session = await auth()

        if (!session?.user || session.user.role !== 'OWNER') {
            return { success: false, error: 'Only owners can view wallet transactions' }
        }

        const wallet = await prisma.wallet.findUnique({
            where: { userId: session.user.id },
        })

        if (!wallet) {
            return { success: false, error: 'Wallet not found' }
        }

        const [transactions, total] = await Promise.all([
            prisma.walletTransaction.findMany({
                where: { walletId: wallet.id },
                include: {
                    paymentRequest: {
                        select: {
                            id: true,
                            clientName: true,
                            description: true,
                            createdAt: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: offset,
            }),
            prisma.walletTransaction.count({
                where: { walletId: wallet.id },
            }),
        ])

        return {
            success: true,
            data: {
                transactions,
                total,
                hasMore: offset + limit < total,
            },
        }
    } catch (error) {
        console.error('Error fetching wallet transactions:', error)
        return { success: false, error: 'Failed to fetch wallet transactions' }
    }
}

export async function getWalletAnalytics() {
    try {
        const session = await auth()

        if (!session?.user || session.user.role !== 'OWNER') {
            return { success: false, error: 'Only owners can view wallet analytics' }
        }

        const [completedRequests, pendingRequests, totalRequests, wallet] = await Promise.all([
            prisma.paymentRequest.count({
                where: { status: 'COMPLETED' },
            }),
            prisma.paymentRequest.count({
                where: { status: { in: ['PENDING', 'LINK_GENERATED'] } },
            }),
            prisma.paymentRequest.count(),
            prisma.wallet.findUnique({
                where: { userId: session.user.id },
                include: {
                    transactions: {
                        select: {
                            amount: true,
                            currency: true,
                            createdAt: true,
                        },
                        orderBy: { createdAt: 'desc' },
                        take: 5,
                    },
                },
            }),
        ])

        // Calculate total earned by currency
        const earnedMap = new Map<Currency, number>()
        earnedMap.set(Currency.USD, 0)
        earnedMap.set(Currency.GBP, 0)
        earnedMap.set(Currency.EUR, 0)

        wallet?.transactions.forEach((transaction) => {
            const currentEarned = earnedMap.get(transaction.currency) || 0
            const amount = typeof transaction.amount === 'number'
                ? transaction.amount
                : parseFloat(transaction.amount.toString())
            earnedMap.set(transaction.currency, currentEarned + amount)
        })

        const totalEarned = Array.from(earnedMap.entries()).map(([currency, amount]) => ({
            currency,
            amount,
        }))

        return {
            success: true,
            data: {
                completedRequests,
                pendingRequests,
                totalRequests,
                totalEarned,
                recentTransactions: wallet?.transactions || [],
            },
        }
    } catch (error) {
        console.error('Error fetching wallet analytics:', error)
        return { success: false, error: 'Failed to fetch wallet analytics' }
    }
}
