import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar'
import { DashboardHeader } from '@/components/layout/dashboard-header'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await auth()

    if (!session) {
        redirect('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <DashboardSidebar user={session.user} />
            <div className="lg:pl-64">
                <DashboardHeader user={session.user} />
                <main className="p-6">{children}</main>
            </div>
        </div>
    )
}
