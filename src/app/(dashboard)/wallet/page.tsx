import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getWalletBalance, getWalletTransactions, getWalletAnalytics } from '@/actions/wallet'
import { WalletOverview } from '@/components/dashboard/wallet-overview'
import { TransactionHistory } from '@/components/dashboard/transaction-history'
import { WalletAnalytics } from '@/components/dashboard/wallet-analytics'

export const dynamic = 'force-dynamic'

export default async function WalletPage() {
    const session = await auth()

    if (!session || session.user.role !== 'OWNER') {
        redirect('/dashboard')
    }

    const [balanceResult, transactionsResult, analyticsResult] = await Promise.all([
        getWalletBalance(),
        getWalletTransactions(10, 0),
        getWalletAnalytics(),
    ])

    const balances = balanceResult.success ? balanceResult.data.balances : []
    const transactions = transactionsResult.success ? transactionsResult.data.transactions : []
    const analytics = analyticsResult.success ? analyticsResult.data : null

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Wallet Dashboard</h1>
                <p className="text-muted-foreground mt-1">
                    Track your earnings and transaction history
                </p>
            </div>

            <WalletOverview balances={balances} />

            {analytics && <WalletAnalytics analytics={analytics} />}

            <TransactionHistory transactions={transactions} />
        </div>
    )
}
