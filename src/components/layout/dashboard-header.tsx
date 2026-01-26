'use client'

import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { UserRole } from '@prisma/client'

interface DashboardHeaderProps {
    user: {
        name?: string | null
        email?: string | null
        role: UserRole
    }
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
    return (
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
            <Button variant="ghost" className="lg:hidden">
                <span className="sr-only">Open sidebar</span>
                <Menu className="h-6 w-6" />
            </Button>

            <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
                <div className="flex flex-1 items-center">
                    <h1 className="text-lg font-semibold text-gray-900">
                        Payment Link Manager
                    </h1>
                </div>
            </div>
        </div>
    )
}
