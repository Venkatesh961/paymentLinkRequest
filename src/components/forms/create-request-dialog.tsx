'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { PlusCircle } from 'lucide-react'
import { createPaymentRequest } from '@/actions/payment-requests'
import {
    createPaymentRequestSchema,
    type CreatePaymentRequestInput,
} from '@/lib/validations'

export function CreateRequestDialog() {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
        watch,
    } = useForm<CreatePaymentRequestInput>({
        resolver: zodResolver(createPaymentRequestSchema),
    })

    const currency = watch('currency')

    const onSubmit = async (data: CreatePaymentRequestInput) => {
        setIsLoading(true)

        try {
            const result = await createPaymentRequest(data)

            if (result.success) {
                toast.success('Payment request created successfully')
                setOpen(false)
                reset()
                router.refresh()
            } else {
                toast.error('Failed to create request', {
                    description: result.error,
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
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    className="bg-gradient-to-br from-blue-600 to-indigo-500 text-white rounded-2xl shadow-md px-6 py-3 text-base font-bold flex items-center gap-2 transition-transform duration-150 hover:scale-105 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-blue-400"
                    size="lg"
                >
                    <PlusCircle className="h-6 w-6 mr-2" />
                    Create Request
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Create Payment Request</DialogTitle>
                    <DialogDescription>
                        Submit a new payment link request. The owner will generate and add the Payment link.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="clientName">Client Name *</Label>
                        <Input
                            id="clientName"
                            placeholder="e.g., Acme Corporation"
                            {...register('clientName')}
                            disabled={isLoading}
                        />
                        {errors.clientName && (
                            <p className="text-sm text-red-500">{errors.clientName.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description *</Label>
                        <Textarea
                            id="description"
                            placeholder="Describe the service or product..."
                            {...register('description')}
                            disabled={isLoading}
                            rows={3}
                        />
                        {errors.description && (
                            <p className="text-sm text-red-500">{errors.description.message}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="currency">Currency *</Label>
                            <Select
                                value={currency}
                                onValueChange={(value) => setValue('currency', value as any)}
                                disabled={isLoading}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="USD">USD ($)</SelectItem>
                                    <SelectItem value="GBP">GBP (£)</SelectItem>
                                    <SelectItem value="EUR">EUR (€)</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.currency && (
                                <p className="text-sm text-red-500">{errors.currency.message}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="amount">Amount (Optional)</Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                {...register('amount')}
                                disabled={isLoading}
                            />
                            {errors.amount && (
                                <p className="text-sm text-red-500">{errors.amount.message}</p>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Creating...' : 'Create Request'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
