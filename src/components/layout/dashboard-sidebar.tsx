'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Home, FileText, Wallet, User, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { signOut } from 'next-auth/react'
import { UserRole } from '@prisma/client'

interface DashboardSidebarProps {
    user: {
        name?: string | null
        email?: string | null
        role: UserRole
    }
}

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, roles: ['OWNER', 'COWORKER'] },
    { name: 'Payment Requests', href: '/requests', icon: FileText, roles: ['OWNER', 'COWORKER'] },
    { name: 'Wallet', href: '/wallet', icon: Wallet, roles: ['OWNER', 'COWORKER'] },
    { name: 'Profile', href: '/profile', icon: User, roles: ['OWNER', 'COWORKER'] },
]

export function DashboardSidebar({ user }: DashboardSidebarProps) {
    const pathname = usePathname()

    const filteredNavigation = navigation.filter((item) =>
        item.roles.includes(user.role)
    )

    return (
        <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
            <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
                <div className="flex h-16 shrink-0 items-center border-b">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600" />
                        <span className="text-lg font-bold text-gray-900">Payment</span>
                    </div>
                </div>
                <nav className="flex flex-1 flex-col">
                    <ul role="list" className="flex flex-1 flex-col gap-y-7">
                        <li>
                            <ul role="list" className="-mx-2 space-y-1">
                                {filteredNavigation.map((item) => {
                                    const isActive = pathname === item.href
                                    return (
                                        <li key={item.name}>
                                            <Link
                                                href={item.href}
                                                className={cn(
                                                    isActive
                                                        ? 'bg-gray-100 text-indigo-600'
                                                        : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50',
                                                    'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
                                                )}
                                            >
                                                <item.icon
                                                    className={cn(
                                                        isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-indigo-600',
                                                        'h-6 w-6 shrink-0'
                                                    )}
                                                    aria-hidden="true"
                                                />
                                                {item.name}
                                            </Link>
                                        </li>
                                    )
                                })}
                            </ul>
                        </li>
                        <li className="mt-auto">
                            <div className="border-t pt-4">
                                <div className="mb-4 px-2">
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        Account
                                    </p>
                                    <p className="text-sm font-medium text-gray-900 mt-2 truncate">
                                        {user.name}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                    <span className={cn(
                                        "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium mt-2",
                                        user.role === 'OWNER'
                                            ? "bg-purple-100 text-purple-700"
                                            : "bg-blue-100 text-blue-700"
                                    )}>
                                        {user.role === 'OWNER' ? 'Owner' : 'Co-worker'}
                                    </span>
                                </div>
                                <Button
                                    variant="ghost"
                                    className="w-full justify-start text-gray-700 hover:text-red-600 hover:bg-red-50"
                                    onClick={() => signOut({ callbackUrl: '/login' })}
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Sign Out
                                </Button>
                            </div>
                        </li>
                    </ul>
                </nav>
            </div>
        </div>
    )
}
