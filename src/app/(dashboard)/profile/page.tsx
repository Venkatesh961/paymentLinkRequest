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
        <div className="space-y-10 bg-[#f7f8fa] min-h-screen px-4 py-8 md:px-10">
            <div className="mb-4">
                <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-1">Profile</h1>
                <p className="text-lg text-gray-500">View your account information</p>
            </div>
            <div className="max-w-xl mx-auto">
                <div className="rounded-2xl shadow-sm border border-gray-200 bg-white transition hover:shadow-md">
                    <div className="p-6">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">Account Details</h2>
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-gray-700">Full Name</span>
                                <span className="text-gray-900">{session.user.name}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-gray-700">Email Address</span>
                                <span className="text-gray-900">{session.user.email}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-gray-700">Role</span>
                                <span>
                                    <Badge className={
                                        session.user.role === 'OWNER'
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-green-100 text-green-800'
                                    }>
                                        {session.user.role === 'OWNER' ? 'Owner (Admin)' : 'Co-worker (Requester)'}
                                    </Badge>
                                </span>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mt-2">
                                    {session.user.role === 'OWNER'
                                        ? 'You have full access to all features including wallet management and adding payment links.'
                                        : 'You can create payment requests and mark them as completed once paid.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
