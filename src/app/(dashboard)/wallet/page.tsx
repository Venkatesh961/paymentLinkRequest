import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import {
  getWalletBalance,
  getWalletTransactions,
  getWalletAnalytics,
} from '@/actions/wallet'
import { WalletOverview } from '@/components/dashboard/wallet-overview'
import { INRWalletCard } from '@/components/dashboard/inr-wallet-card'
import { getINRBalance } from '@/actions/wallet'
import { TransactionHistory } from '@/components/dashboard/transaction-history'
import { WalletAnalytics } from '@/components/dashboard/wallet-analytics'


export default async function WalletPage() {
  const session = await auth()

  if (!session) {
    redirect('/login')
  }

  const [balanceResult, transactionsResult, analyticsResult, inrResult] = await Promise.all([
    getWalletBalance(),
    getWalletTransactions(10, 0),
    getWalletAnalytics(),
    getINRBalance(),
  ])

  const balances =
    balanceResult.success && balanceResult.data
      ? balanceResult.data.balances
      : []

  const transactions =
    transactionsResult.success && transactionsResult.data
      ? transactionsResult.data.transactions
      : []

  const analytics =
    analyticsResult.success && analyticsResult.data
      ? analyticsResult.data
      : null

  const inrBalance = inrResult.success && inrResult.data ? Number(inrResult.data.inrBalance) : 0
  const inrUpdatedAt = inrResult.success && inrResult.data ? inrResult.data.inrUpdatedAt : ''
  const isAdmin = session.user.role === 'OWNER'

  return (
    <div className="min-h-screen bg-neutral-50 px-6 py-8 md:px-10 space-y-10">
      {/* Header */}
      <header className="space-y-1">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">
          Wallet
        </h1>
        <p className="text-sm md:text-base text-gray-500">
          Overview of balances and recent transactions
        </p>
      </header>


      {/* INR Manual Balance Card */}
      <INRWalletCard isAdmin={isAdmin} />

      {/* Wallet Balances */}
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
        <WalletOverview balances={balances} />
      </section>

      {/* Currency Conversion Chart */}
     

      {/* Analytics */}
      {analytics && (
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <WalletAnalytics analytics={analytics} />
        </section>
      )}

      {/* Transactions */}
      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
        <div className="border-b px-6 py-4">
          <h2 className="text-base font-semibold text-gray-900">
            Transaction history
          </h2>
          <p className="text-sm text-gray-500">
            Latest completed payments
          </p>
        </div>

        <div className="p-4 md:p-6">
          <TransactionHistory transactions={transactions} />
        </div>
      </section>
    </div>
  )
}
