import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getPaymentRequests } from '@/actions/payment-requests'
import { getWalletBalance } from '@/actions/wallet'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ArrowRight, FileText, Wallet as WalletIcon } from 'lucide-react'
import { CopyLinkButton } from '@/components/ui/copy-link-button'

export const dynamic = 'force-dynamic'

type PaymentStatus = 'PENDING' | 'LINK_GENERATED' | 'COMPLETED'

interface PaymentRequest {
  id: string
  clientName: string
  description: string | null
  amount: number | null
  currency: string
  status: PaymentStatus
  createdAt: Date
  payoneerPaymentLink: string | null
  createdBy: { name: string }
}

interface WalletBalance {
  currency: string
  balance: string
}

interface WalletData {
  balances: WalletBalance[]
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect('/login')

  const requestsResult = await getPaymentRequests()
  const requests: PaymentRequest[] =
    requestsResult.success ? requestsResult.data : []

  const pendingCount = requests.filter(r => r.status === 'PENDING').length
  const linkGeneratedCount = requests.filter(r => r.status === 'LINK_GENERATED').length
  const completedCount = requests.filter(r => r.status === 'COMPLETED').length

  let walletData: WalletData | null = null
  const balanceResult = await getWalletBalance()
  if (balanceResult.success && balanceResult.data) {
    walletData = {
      balances: balanceResult.data.balances.map((b: any) => ({
        currency: b.currency,
        balance: b.balance.toString(),
      })),
    }
  }

  return (
    <div className="space-y-10 bg-[#f7f8fa] min-h-screen px-4 py-8 md:px-10">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-1">
          Welcome back, {session.user.name}!
        </h1>
        <p className="text-lg text-gray-500">
          {session.user.role === 'OWNER'
            ? 'Manage payment requests and track earnings'
            : 'Create and track your payment requests'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <StatCard title="Pending" value={pendingCount} icon={<FileText className="h-5 w-5 text-amber-500" />} />
        <StatCard title="Link Generated" value={linkGeneratedCount} icon={<ArrowRight className="h-5 w-5 text-blue-600" />} />
        <StatCard title="Completed" value={completedCount} icon={<WalletIcon className="h-5 w-5 text-green-600" />} />
      </div>

      {/* Wallet */}
      {walletData && (
        <Card className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle>Wallet</CardTitle>
            <CardDescription>Your current balances</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {walletData.balances.map(balance => (
                <div
                  key={balance.currency}
                  className="rounded-2xl border bg-gray-50 p-4"
                >
                  <p className="text-xs font-medium text-gray-500 uppercase">
                    {balance.currency}
                  </p>
                  <p className="text-2xl font-extrabold text-gray-900">
                    {formatCurrency(balance.balance, balance.currency)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Requests */}
      <Card className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Recent Requests</CardTitle>
              <CardDescription>Your latest payment requests</CardDescription>
            </div>
            <Link href="/requests">
              <Button variant="outline">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-3">
            {requests.slice(0, 5).map(request => (
              <div
                key={request.id}
                className="grid grid-cols-[1fr_auto_1fr] items-center gap-6 p-4 rounded-2xl border bg-gray-50 hover:bg-blue-50/40 transition"
              >
                {/* LEFT */}
                <div className="min-w-0">
                  <p className="font-medium truncate">{request.clientName}</p>
                  {request.description && (
                    <p className="text-sm text-gray-500 truncate">
                      {request.description}
                    </p>
                  )}
                </div>

                {/* CENTER */}
                <div className="flex justify-center">
                  {request.status === 'PENDING' && <Badge variant="warning">Pending</Badge>}
                  {request.status === 'COMPLETED' && <Badge variant="success">Completed</Badge>}
                  {request.status === 'LINK_GENERATED' && (
                    <div className="flex flex-col items-center gap-2">
                      <Badge variant="info">Link Generated</Badge>
                      {request.payoneerPaymentLink && (
                        <CopyLinkButton link={request.payoneerPaymentLink} />
                      )}
                    </div>
                  )}
                </div>

                {/* RIGHT */}
                <div className="flex flex-col items-end">
                  {request.amount && (
                    <p className="font-semibold">
                      {formatCurrency(request.amount.toString(), request.currency)}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {formatDate(request.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* Helper */
function StatCard({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <Card className="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-gray-700">
            {title}
          </CardTitle>
          <div className="text-gray-500">{icon}</div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="text-3xl font-extrabold text-gray-900">
          {value}
        </div>
      </CardContent>
    </Card>
  )
}

