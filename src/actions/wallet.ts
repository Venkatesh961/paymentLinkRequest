'use server'
import Decimal from 'decimal.js'
// --- INR Manual Balance Actions ---
export async function getINRBalance(userId?: string) {
    const session = await auth()
    if (!session?.user) return { success: false, error: 'Unauthorized' }

    let targetUserId: string | undefined = userId
    if (!targetUserId) {
        if (session.user.role === 'OWNER') {
            targetUserId = session.user.id
        } else if (session.user.role === 'COWORKER') {
            // Fetch coworker's adminId
            const coworker = await prisma.user.findUnique({
                where: { id: session.user.id },
                select: { adminId: true },
            })
            if (!coworker?.adminId) return { success: false, error: 'No admin linked' }
            targetUserId = coworker.adminId
        }
    }
    if (!targetUserId) return { success: false, error: 'No wallet owner found' }
    const wallet = await prisma.wallet.findUnique({ where: { userId: targetUserId } })
    if (!wallet) return { success: false, error: 'Wallet not found' }
    return {
        success: true,
        data: {
            inrBalance: wallet.inrBalance,
            inrUpdatedAt: wallet.inrUpdatedAt,
            inrUpdatedById: wallet.inrUpdatedById,
        }
    }
}

export async function updateINRBalance(newBalance: number, userId?: string) {
    const session = await auth()
    if (!session?.user || session.user.role !== 'OWNER') return { success: false, error: 'Forbidden' }
    if (isNaN(newBalance)) return { success: false, error: 'Invalid amount' }
    const targetUserId = userId || session.user.id
    const wallet = await prisma.wallet.findUnique({ where: { userId: targetUserId } })
    if (!wallet) return { success: false, error: 'Wallet not found' }

    // If you want to increment/decrement, pass a delta value (positive or negative)
    // If you want to set, pass the new value and set isSet=true
    // For now, let's increment by the value provided (can be negative for decrement)
    await prisma.wallet.update({
        where: { userId: targetUserId },
        data: {
            inrBalance: { increment: newBalance },
            inrUpdatedById: session.user.id,
            inrUpdatedAt: new Date(),
        }
    })
    return { success: true }
}


import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { Currency } from '@prisma/client'

interface BalanceByCurrency {
    currency: Currency
    balance: number
}

export async function getWalletBalance() {
    try {
        const session = await auth();
        if (!session?.user) {
            return { success: false, error: 'Unauthorized' };
        }

        // Determine whose wallet to show: admin's for coworker, own for admin
        let targetUserId = session.user.id;
        if (session.user.role === 'COWORKER') {
            const coworker = await prisma.user.findUnique({
                where: { id: session.user.id },
                select: { adminId: true },
            });
            if (!coworker?.adminId) return { success: false, error: 'No admin linked' };
            targetUserId = coworker.adminId;
        }

        const wallet = await prisma.wallet.findUnique({
            where: { userId: targetUserId },
            include: {
                transactions: {
                    select: {
                        amount: true,
                        currency: true,
                    },
                },
            },
        });

        if (!wallet) {
            return { success: false, error: 'Wallet not found' };
        }

        // Calculate balance by currency
        const balanceMap = new Map<Currency, number>();
        balanceMap.set(Currency.USD, 0);
        balanceMap.set(Currency.GBP, 0);
        balanceMap.set(Currency.EUR, 0);

        wallet.transactions.forEach((transaction: { amount: number | string; currency: Currency }) => {
            const currentBalance: number = balanceMap.get(transaction.currency) || 0;
            const amount: number = typeof transaction.amount === 'number'
                ? transaction.amount
                : parseFloat(transaction.amount.toString());
            balanceMap.set(transaction.currency, currentBalance + amount);
        });

        const balances: BalanceByCurrency[] = Array.from(balanceMap.entries()).map(
            ([currency, balance]) => ({ currency, balance })
        );

        return {
            success: true,
            data: {
                balances,
                totalTransactions: wallet.transactions.length,
            },
        };
    } catch (error) {
        console.error('Error fetching wallet balance:', error);
        return { success: false, error: 'Failed to fetch wallet balance' };
    }
}

export async function getWalletTransactions(limit: number = 10, offset: number = 0) {
    try {
        const session = await auth()

        if (!session?.user) {
            return { success: false, error: 'Unauthorized' }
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

        if (!session?.user) {
            return { success: false, error: 'Unauthorized' }
        }

        const [completedRequests, pendingRequests, totalRequests, wallet] = await Promise.all([
            prisma.paymentRequest.count({
                where: { status: 'COMPLETED', createdById: session.user.id },
            }),
            prisma.paymentRequest.count({
                where: { status: { in: ['PENDING', 'LINK_GENERATED'] }, createdById: session.user.id },
            }),
            prisma.paymentRequest.count({ where: { createdById: session.user.id } }),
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

        wallet?.transactions.forEach((transaction: { amount: number | string; currency: Currency; createdAt: Date }) => {
            const currentEarned: number = earnedMap.get(transaction.currency) || 0
            const amount: number = typeof transaction.amount === 'number'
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
