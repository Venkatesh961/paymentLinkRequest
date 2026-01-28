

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
                return (
                    <Card key={balance.currency} className="overflow-hidden border border-gray-200 rounded-2xl bg-white shadow-sm transition hover:shadow-md">
                        <CardHeader className="pb-2 bg-white">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 bg-gray-50 mr-2">
                                    <Icon className="h-5 w-5 text-gray-500" />
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                                    {balance.currency}
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <div className="text-3xl font-extrabold text-gray-900">
                                {formatCurrency(balance.balance, balance.currency)}
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                                Total in {balance.currency}
                            </p>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
