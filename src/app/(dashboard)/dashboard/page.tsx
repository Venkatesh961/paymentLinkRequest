import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getPaymentRequests } from '@/actions/payment-requests'
import { getWalletBalance } from '@/actions/wallet'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ArrowRight, FileText, Wallet as WalletIcon, TrendingUp } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
    const session = await auth()

    if (!session) {
        redirect('/login')
    }

    const requestsResult = await getPaymentRequests()
    const requests = requestsResult.success ? requestsResult.data : []

    // Get summary data
    const pendingCount = requests.filter((r) => r.status === 'PENDING').length
    const linkGeneratedCount = requests.filter((r) => r.status === 'LINK_GENERATED').length
    const completedCount = requests.filter((r) => r.status === 'COMPLETED').length

    // Get wallet data for owners
    let walletData = null
    if (session.user.role === 'OWNER') {
        const balanceResult = await getWalletBalance()
        if (balanceResult.success) {
            walletData = balanceResult.data
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    Welcome back, {session.user.name}!
                </h1>
                <p className="text-muted-foreground mt-1">
                    {session.user.role === 'OWNER'
                        ? 'Manage payment requests and track earnings'
                        : 'Create and track your payment requests'}
                </p>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pendingCount}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Awaiting payment link
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Link Generated</CardTitle>
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{linkGeneratedCount}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Ready for payment
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed</CardTitle>
                        <div className="h-4 w-4 rounded-full bg-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{completedCount}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Successfully paid
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Wallet Overview for Owners */}
            {session.user.role === 'OWNER' && walletData && (
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Wallet Balance</CardTitle>
                                <CardDescription>Your total earnings by currency</CardDescription>
                            </div>
                            <Link href="/wallet">
                                <Button variant="outline">
                                    View Wallet <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            {walletData.balances.map((balance) => (
                                <div key={balance.currency} className="border rounded-lg p-4">
                                    <p className="text-sm text-muted-foreground">{balance.currency}</p>
                                    <p className="text-2xl font-bold mt-1">
                                        {formatCurrency(balance.balance, balance.currency)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Recent Requests */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Recent Requests</CardTitle>
                            <CardDescription>
                                {session.user.role === 'OWNER'
                                    ? 'Latest payment requests from your team'
                                    : 'Your recent payment requests'}
                            </CardDescription>
                        </div>
                        <Link href="/requests">
                            <Button variant="outline">
                                View All <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {requests.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground">No payment requests yet</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {requests.slice(0, 5).map((request) => (
                                <div
                                    key={request.id}
                                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium">{request.clientName}</p>
                                            {request.status === 'PENDING' && (
                                                <Badge variant="warning">Pending</Badge>
                                            )}
                                            {request.status === 'LINK_GENERATED' && (
                                                <Badge variant="info">Link Generated</Badge>
                                            )}
                                            {request.status === 'COMPLETED' && (
                                                <Badge variant="success">Completed</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-1 max-w-md truncate">
                                            {request.description}
                                        </p>
                                        {session.user.role === 'OWNER' && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                By: {request.createdBy.name}
                                            </p>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        {request.amount && (
                                            <p className="font-semibold">
                                                {formatCurrency(request.amount.toString(), request.currency)}
                                            </p>
                                        )}
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {formatDate(request.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
