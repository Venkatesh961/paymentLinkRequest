'use client'

import { WalletTransaction, PaymentRequest } from '@prisma/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ArrowDownRight } from 'lucide-react'

type TransactionWithRequest = WalletTransaction & {
    paymentRequest: Pick<PaymentRequest, 'id' | 'clientName' | 'description' | 'createdAt'>
}

interface TransactionHistoryProps {
    transactions: TransactionWithRequest[]
}

export function TransactionHistory({ transactions }: TransactionHistoryProps) {
    if (transactions.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>Your completed payment transactions</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-12">
                        <p className="text-gray-500">No transactions yet</p>
                        <p className="text-sm text-gray-400 mt-2">
                            Transactions will appear here when requests are marked as completed
                        </p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Your completed payment transactions</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {transactions.map((transaction) => (
                        <div
                            key={transaction.id}
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                                    <ArrowDownRight className="h-5 w-5 text-green-600" />
                                </div>
                                <div>
                                    <p className="font-medium">{transaction.paymentRequest.clientName}</p>
                                    <p className="text-sm text-gray-500 max-w-md truncate">
                                        {transaction.paymentRequest.description}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {formatDate(transaction.createdAt)}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-semibold text-lg text-green-600">
                                    +{formatCurrency(transaction.amount.toString(), transaction.currency)}
                                </p>
                                <p className="text-xs text-gray-500">{transaction.currency}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
