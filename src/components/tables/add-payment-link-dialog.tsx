'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PaymentRequest } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { addPayoneerLink } from '@/actions/payment-requests'

interface AddPaymentLinkDialogProps {
    request: PaymentRequest
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function AddPaymentLinkDialog({
    request,
    open,
    onOpenChange,
}: AddPaymentLinkDialogProps) {
    const router = useRouter()
    const [paymentLink, setPaymentLink] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            const result = await addPayoneerLink({
                requestId: request.id,
                payoneerPaymentLink: paymentLink,
            })

            if (result.success) {
                toast.success('Payment link added successfully')
                onOpenChange(false)
                setPaymentLink('')
                router.refresh()
            } else {
                toast.error('Failed to add payment link', {
                    description: result.error,
                })
            }
        } catch (error) {
            toast.error('An error occurred')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Add Payoneer Payment Link</DialogTitle>
                    <DialogDescription>
                        Paste the Payoneer payment link for this request
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded">
                        <p className="text-sm font-medium text-blue-900">Request Details</p>
                        <p className="text-sm text-blue-700 mt-1">
                            <span className="font-semibold">Client:</span> {request.clientName}
                        </p>
                        <p className="text-sm text-blue-700">
                            <span className="font-semibold">Description:</span> {request.description}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="paymentLink">Payoneer Payment Link *</Label>
                            <Input
                                id="paymentLink"
                                type="url"
                                placeholder="https://payoneer.com/pay/..."
                                value={paymentLink}
                                onChange={(e) => setPaymentLink(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                            <p className="text-xs text-gray-500">
                                Generate this link manually from your Payoneer account and paste it here
                            </p>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? 'Adding...' : 'Add Payment Link'}
                            </Button>
                        </DialogFooter>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    )
}
