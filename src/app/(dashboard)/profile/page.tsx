import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function ProfilePage() {
    const session = await auth()

    if (!session) {
        redirect('/login')
    }

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
                <p className="text-muted-foreground mt-1">
                    View your account information
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Account Details</CardTitle>
                    <CardDescription>Your personal information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                        <p className="text-lg font-semibold mt-1">{session.user.name}</p>
                    </div>

                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Email Address</p>
                        <p className="text-lg font-semibold mt-1">{session.user.email}</p>
                    </div>

                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Role</p>
                        <div className="mt-2">
                            <Badge variant={session.user.role === 'OWNER' ? 'default' : 'secondary'}>
                                {session.user.role === 'OWNER' ? 'Owner (Admin)' : 'Co-worker (Requester)'}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            {session.user.role === 'OWNER'
                                ? 'You have full access to all features including wallet management and adding payment links.'
                                : 'You can create payment requests and mark them as completed once paid.'}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
