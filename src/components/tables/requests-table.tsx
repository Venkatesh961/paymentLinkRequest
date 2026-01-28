'use client'

import { useState } from 'react'
import { PaymentRequest, User, PaymentRequestStatus } from '@prisma/client'
import { formatCurrency, formatDate, copyToClipboard } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Copy, MoreVertical, CheckCircle, Link as LinkIcon } from 'lucide-react'
import { toast } from 'sonner'
import { AddPaymentLinkDialog } from './add-payment-link-dialog'
import { markRequestCompleted, deletePaymentRequest } from '@/actions/payment-requests'
import { useRouter } from 'next/navigation'

type PaymentRequestWithUser = PaymentRequest & {
    createdBy: Pick<User, 'id' | 'name' | 'email'>
}

interface RequestsTableProps {
    requests: PaymentRequestWithUser[]
    userRole: 'OWNER' | 'COWORKER'
    userId: string
}

function getStatusBadge(status: PaymentRequestStatus) {
    switch (status) {
        case 'PENDING':
            return <Badge variant="warning">Pending</Badge>
        case 'LINK_GENERATED':
            return <Badge variant="info">Link Generated</Badge>
        case 'COMPLETED':
            return <Badge variant="success">Completed</Badge>
    }
}

export function RequestsTable({ requests, userRole, userId }: RequestsTableProps) {
    const router = useRouter()
    const [selectedRequest, setSelectedRequest] = useState<PaymentRequestWithUser | null>(null)
    const [linkDialogOpen, setLinkDialogOpen] = useState(false)
    const [loadingId, setLoadingId] = useState<string | null>(null)

    const handleCopyLink = async (link: string) => {
        const success = await copyToClipboard(link)
        if (success) {
            toast.success('Payment link copied to clipboard')
        } else {
            toast.error('Failed to copy link')
        }
    }

    const handleMarkCompleted = async (requestId: string) => {
        setLoadingId(requestId)
        try {
            const result = await markRequestCompleted({ requestId })

            if (result.success) {
                toast.success('Request marked as completed')
                router.refresh()
            } else {
                toast.error('Failed to mark as completed', {
                    description: result.error,
                })
            }
        } catch (error) {
            toast.error('An error occurred')
        } finally {
            setLoadingId(null)
        }
    }


    const handleDelete = async (requestId: string) => {
        setLoadingId(requestId)
        try {
            const result = await deletePaymentRequest(requestId)
            if (result.success) {
                toast.success('Request deleted')
                router.refresh()
            } else {
                toast.error('Failed to delete request', {
                    description: result.error,
                })
            }
        } catch (error) {
            toast.error('An error occurred')
        } finally {
            setLoadingId(null)
        }
    }

    const handleAddLink = (request: PaymentRequestWithUser) => {
        setSelectedRequest(request)
        setLinkDialogOpen(true)
    }

    if (requests.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-lg border">
                <p className="text-gray-500">No payment requests yet</p>
                <p className="text-sm text-gray-400 mt-2">
                    {userRole === 'COWORKER'
                        ? 'Create your first payment request to get started'
                        : 'No payment requests have been created yet'}
                </p>
            </div>
        )
    }

    return (
        <>
            <div className="rounded-lg border bg-white shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Client</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Currency</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            {userRole === 'OWNER' && <TableHead>Requested By</TableHead>}
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {requests.map((request) => (
                            <TableRow key={request.id}>
                                <TableCell className="font-medium">{request.clientName}</TableCell>
                                <TableCell className="max-w-xs truncate">{request.description}</TableCell>
                                <TableCell>{request.currency}</TableCell>
                                <TableCell>
                                    {request.amount
                                        ? formatCurrency(request.amount.toString(), request.currency)
                                        : '-'}
                                </TableCell>
                                <TableCell>{getStatusBadge(request.status)}</TableCell>
                                {userRole === 'OWNER' && (
                                    <TableCell>
                                        <div>
                                            <p className="font-medium text-sm">{request.createdBy.name}</p>
                                            <p className="text-xs text-gray-500">{request.createdBy.email}</p>
                                        </div>
                                    </TableCell>
                                )}
                                <TableCell className="text-sm text-gray-500">
                                    {formatDate(request.createdAt)}
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="sm">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            {request.payoneerPaymentLink && (
                                                <DropdownMenuItem
                                                    onClick={() => handleCopyLink(request.payoneerPaymentLink!)}
                                                >
                                                    <Copy className="mr-2 h-4 w-4" />
                                                    Copy Payment Link
                                                </DropdownMenuItem>
                                            )}

                                            {userRole === 'OWNER' && request.status === 'PENDING' && (
                                                <DropdownMenuItem onClick={() => handleAddLink(request)}>
                                                    <LinkIcon className="mr-2 h-4 w-4" />
                                                    Add Payment Link
                                                </DropdownMenuItem>
                                            )}

                                            {request.createdById === userId &&
                                                request.status === 'LINK_GENERATED' && (
                                                    <DropdownMenuItem
                                                        onClick={() => handleMarkCompleted(request.id)}
                                                        disabled={loadingId === request.id}
                                                    >
                                                        <CheckCircle className="mr-2 h-4 w-4" />
                                                        {loadingId === request.id ? 'Marking...' : 'Mark as Completed'}
                                                    </DropdownMenuItem>
                                                )}

                                            {/* Delete button for owner (all requests) and coworker (their own, if pending) */}
                                            {((userRole === 'OWNER') || (request.createdById === userId && request.status === 'PENDING')) && (
                                                <DropdownMenuItem
                                                    onClick={() => handleDelete(request.id)}
                                                    disabled={loadingId === request.id}
                                                >
                                                    <span className="text-red-600">Delete</span>
                                                </DropdownMenuItem>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {selectedRequest && (
                <AddPaymentLinkDialog
                    request={selectedRequest}
                    open={linkDialogOpen}
                    onOpenChange={setLinkDialogOpen}
                />
            )}
        </>
    )
}
