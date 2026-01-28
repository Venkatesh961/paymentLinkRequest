import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getPaymentRequests } from '@/actions/payment-requests'
import { CreateRequestDialog } from '@/components/forms/create-request-dialog'
import { RequestsTable } from '@/components/tables/requests-table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default async function RequestsPage() {
    const session = await auth()

    if (!session) {
        redirect('/login')
    }

    const result = await getPaymentRequests()
    const requests = result.success ? result.data : []

    return (
        <div className="space-y-10 bg-[#f7f8fa] min-h-screen px-4 py-8 md:px-10">
            <div className="flex items-center justify-between mb-2">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-1">Payment Requests</h1>
                    <p className="text-lg text-gray-500">
                        {session.user.role === 'OWNER'
                            ? 'Manage all payment link requests from your team'
                            : 'Create and track your payment link requests'}
                    </p>
                </div>
                {session.user.role === 'COWORKER' && <CreateRequestDialog />}
            </div>

            <Card className="rounded-2xl shadow-sm border border-gray-200 bg-white transition hover:shadow-md">
                <CardHeader>
                    <CardTitle className="text-lg font-bold text-gray-800">
                        {session.user.role === 'OWNER' ? 'All Requests' : 'My Requests'}
                    </CardTitle>
                    <CardDescription className="text-gray-500">
                        {session.user.role === 'OWNER'
                            ? 'View and manage payment requests from all users'
                            : 'View and manage your payment requests'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <RequestsTable
                        requests={requests}
                        userRole={session.user.role}
                        userId={session.user.id}
                    />
                </CardContent>
            </Card>
        </div>
    )
}
