'use client'

import { Currency } from '@prisma/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { DollarSign, Euro, PoundSterling } from 'lucide-react'

interface Balance {
    currency: Currency
    balance: number
}

interface WalletOverviewProps {
    balances: Balance[]
}

const currencyIcons = {
    USD: DollarSign,
    GBP: PoundSterling,
    EUR: Euro,
}

const currencyColors = {
    USD: 'from-green-500 to-emerald-600',
    GBP: 'from-blue-500 to-indigo-600',
    EUR: 'from-purple-500 to-violet-600',
}

export function WalletOverview({ balances }: WalletOverviewProps) {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            {balances.map((balance) => {
                const Icon = currencyIcons[balance.currency]
                const colorClass = currencyColors[balance.currency]

                return (
                    <Card key={balance.currency} className="overflow-hidden">
                        <CardHeader className={`bg-gradient-to-br ${colorClass} text-white pb-2`}>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-medium">
                                    {balance.currency} Balance
                                </CardTitle>
                                <Icon className="h-4 w-4 opacity-75" />
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="text-3xl font-bold">
                                {formatCurrency(balance.balance, balance.currency)}
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                                Total earnings in {balance.currency}
                            </p>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
