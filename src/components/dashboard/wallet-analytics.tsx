'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { CheckCircle, Clock, FileText } from 'lucide-react'
import { Currency } from '@prisma/client'

interface Analytics {
    completedRequests: number
    pendingRequests: number
    totalRequests: number
    totalEarned: Array<{ currency: Currency; amount: number }>
}

interface WalletAnalyticsProps {
    analytics: Analytics
}

export function WalletAnalytics({ analytics }: WalletAnalyticsProps) {
    const completionRate = analytics.totalRequests > 0
        ? Math.round((analytics.completedRequests / analytics.totalRequests) * 100)
        : 0

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{analytics.totalRequests}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                        All payment requests
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Completed</CardTitle>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{analytics.completedRequests}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                        Successfully completed
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending</CardTitle>
                    <Clock className="h-4 w-4 text-yellow-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{analytics.pendingRequests}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                        Awaiting completion
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                    <div className="h-4 w-4 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{completionRate}%</div>
                    <p className="text-xs text-muted-foreground mt-1">
                        Of all requests
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
