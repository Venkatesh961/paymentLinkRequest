'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { registerUser } from '@/actions/auth'

export default function RegisterPage() {

    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'COWORKER' as 'OWNER' | 'COWORKER',
        adminId: '',
    })

    // Fetch admins for coworker registration (client-side)
    const [admins, setAdmins] = useState<any[]>([]);
    useEffect(() => {
        if (formData.role === 'COWORKER') {
            fetch('/api/admins')
                .then(res => res.json())
                .then(setAdmins)
                .catch(() => setAdmins([]));
        }
    }, [formData.role]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match')
            return
        }

        setIsLoading(true)

        try {
            const result = await registerUser({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
                adminId: formData.role === 'COWORKER' ? formData.adminId : undefined,
            })

            if (result.success) {
                toast.success('Registration successful', {
                    description: 'You can now log in with your credentials',
                })
                router.push('/login')
            } else {
                toast.error('Registration failed', {
                    description: result.error || 'Please try again',
                })
            }
        } catch (error) {
            toast.error('An error occurred', {
                description: 'Please try again later',
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">
                        Create Account
                    </CardTitle>
                    <CardDescription className="text-center">
                        Register for Payment Link Manager
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                type="text"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="your@email.com"
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({ ...formData, email: e.target.value })
                                }
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <Select
                                value={formData.role}
                                onValueChange={(value: 'OWNER' | 'COWORKER') =>
                                    setFormData({ ...formData, role: value, adminId: '' })
                                }
                                disabled={isLoading}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="COWORKER">Co-worker (Requester)</SelectItem>
                                    <SelectItem value="OWNER">Owner (Admin)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {formData.role === 'COWORKER' && (
                            <div className="space-y-2">
                                <Label htmlFor="adminId">Select Admin</Label>
                                <Select
                                    value={formData.adminId}
                                    onValueChange={(value: string) => setFormData({ ...formData, adminId: value })}
                                    disabled={isLoading}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select an admin" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {admins.map((admin: any) => (
                                            <SelectItem key={admin.id} value={admin.id}>
                                                {admin.name} ({admin.email})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData({ ...formData, password: e.target.value })
                                }
                                required
                                disabled={isLoading}
                            />
                            <p className="text-xs text-muted-foreground">
                                Must be 8+ characters with uppercase, lowercase, number, and special character
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                value={formData.confirmPassword}
                                onChange={(e) =>
                                    setFormData({ ...formData, confirmPassword: e.target.value })
                                }
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? 'Creating account...' : 'Create Account'}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter>
                    <div className="text-sm text-muted-foreground text-center w-full">
                        Already have an account?{' '}
                        <Link href="/login" className="text-primary hover:underline">
                            Sign in
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}
