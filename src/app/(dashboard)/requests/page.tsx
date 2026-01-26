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
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Payment Requests</h1>
                    <p className="text-muted-foreground mt-1">
                        {session.user.role === 'OWNER'
                            ? 'Manage all payment link requests from your team'
                            : 'Create and track your payment link requests'}
                    </p>
                </div>
                {session.user.role === 'COWORKER' && <CreateRequestDialog />}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>
                        {session.user.role === 'OWNER' ? 'All Requests' : 'My Requests'}
                    </CardTitle>
                    <CardDescription>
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
