'use server'

import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import {
    createPaymentRequestSchema,
    addPaymentLinkSchema,
    markRequestCompletedSchema,
    type CreatePaymentRequestInput,
    type AddPaymentLinkInput,
    type MarkRequestCompletedInput,
} from '@/lib/validations'
import { PaymentRequestStatus, Currency } from '@prisma/client'
import { revalidatePath } from 'next/cache'

export async function createPaymentRequest(data: CreatePaymentRequestInput) {
    try {
        const session = await auth()

        if (!session?.user) {
            return { success: false, error: 'Unauthorized' }
        }

        // Validate input
        const validated = createPaymentRequestSchema.parse(data)

        // Create payment request
        const paymentRequest = await prisma.paymentRequest.create({
            data: {
                clientName: validated.clientName,
                description: validated.description,
                currency: validated.currency as Currency,
                amount: validated.amount ? parseFloat(validated.amount) : null,
                createdById: session.user.id,
                status: PaymentRequestStatus.PENDING,
            },
        })

        revalidatePath('/requests')
        revalidatePath('/dashboard')

        return {
            success: true,
            data: paymentRequest,
            message: 'Payment request created successfully',
        }
    } catch (error) {
        console.error('Error creating payment request:', error)

        if (error instanceof Error) {
            return { success: false, error: error.message }
        }

        return { success: false, error: 'Failed to create payment request' }
    }
}

export async function getPaymentRequests() {
    try {
        const session = await auth()

        if (!session?.user) {
            return { success: false, error: 'Unauthorized' }
        }

        let requests

        // Owners can see all requests, coworkers only see their own
        if (session.user.role === 'OWNER') {
            requests = await prisma.paymentRequest.findMany({
                include: {
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            })
        } else {
            requests = await prisma.paymentRequest.findMany({
                where: {
                    createdById: session.user.id,
                },
                include: {
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            })
        }

        return { success: true, data: requests }
    } catch (error) {
        console.error('Error fetching payment requests:', error)
        return { success: false, error: 'Failed to fetch payment requests' }
    }
}

export async function getPaymentRequestById(id: string) {
    try {
        const session = await auth()

        if (!session?.user) {
            return { success: false, error: 'Unauthorized' }
        }

        const request = await prisma.paymentRequest.findUnique({
            where: { id },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        })

        if (!request) {
            return { success: false, error: 'Payment request not found' }
        }

        // Verify access: owners can see all, coworkers only their own
        if (session.user.role !== 'OWNER' && request.createdById !== session.user.id) {
            return { success: false, error: 'Access denied' }
        }

        return { success: true, data: request }
    } catch (error) {
        console.error('Error fetching payment request:', error)
        return { success: false, error: 'Failed to fetch payment request' }
    }
}

export async function addPayoneerLink(data: AddPaymentLinkInput) {
    try {
        const session = await auth()

        if (!session?.user || session.user.role !== 'OWNER') {
            return { success: false, error: 'Only owners can add payment links' }
        }

        // Validate input
        const validated = addPaymentLinkSchema.parse(data)

        // Update payment request
        const updatedRequest = await prisma.paymentRequest.update({
            where: { id: validated.requestId },
            data: {
                payoneerPaymentLink: validated.payoneerPaymentLink,
                status: PaymentRequestStatus.LINK_GENERATED,
            },
        })

        revalidatePath('/requests')
        revalidatePath('/dashboard')

        return {
            success: true,
            data: updatedRequest,
            message: 'Payment link added successfully',
        }
    } catch (error) {
        console.error('Error adding payment link:', error)

        if (error instanceof Error) {
            return { success: false, error: error.message }
        }

        return { success: false, error: 'Failed to add payment link' }
    }
}

export async function markRequestCompleted(data: MarkRequestCompletedInput) {
    try {
        const session = await auth()

        if (!session?.user) {
            return { success: false, error: 'Unauthorized' }
        }

        // Validate input
        const validated = markRequestCompletedSchema.parse(data)

        // Get the request
        const request = await prisma.paymentRequest.findUnique({
            where: { id: validated.requestId },
        })

        if (!request) {
            return { success: false, error: 'Payment request not found' }
        }

        // Verify that the user is the creator
        if (request.createdById !== session.user.id) {
            return { success: false, error: 'You can only mark your own requests as completed' }
        }

        // Verify status
        if (request.status !== PaymentRequestStatus.LINK_GENERATED) {
            return { success: false, error: 'Payment link must be generated first' }
        }

        // Start transaction
        const result = await prisma.$transaction(async (tx: typeof prisma) => {
            // Update request status
            const updatedRequest = await tx.paymentRequest.update({
                where: { id: validated.requestId },
                data: { status: PaymentRequestStatus.COMPLETED },
            })

            // Fetch the updated request (now status is COMPLETED)
            const completedRequest = await tx.paymentRequest.findUnique({
                where: { id: validated.requestId },
            })

            // Find the OWNER user
            const owner = await tx.user.findFirst({
                where: { role: 'OWNER' },
            })

            if (!owner) {
                throw new Error('Owner not found')
            }

            // Get owner's wallet
            const ownerWallet = await tx.wallet.findUnique({
                where: { userId: owner.id },
            })

            if (!ownerWallet) {
                throw new Error('Owner wallet not found')
            }

            // Get coworker's wallet
            const coworkerWallet = await tx.wallet.findUnique({
                where: { userId: completedRequest?.createdById },
            })

            // Create wallet transaction for owner if amount is specified
            if (completedRequest && completedRequest.amount) {
                await tx.walletTransaction.create({
                    data: {
                        amount: completedRequest.amount,
                        currency: completedRequest.currency,
                        paymentRequestId: completedRequest.id,
                        walletId: ownerWallet.id,
                    },
                })
                // Also create wallet transaction for coworker if wallet exists
                if (coworkerWallet) {
                    await tx.walletTransaction.create({
                        data: {
                            amount: completedRequest.amount,
                            currency: completedRequest.currency,
                            paymentRequestId: completedRequest.id,
                            walletId: coworkerWallet.id,
                        },
                    })
                }
            }

            return updatedRequest
        })

        revalidatePath('/requests')
        revalidatePath('/wallet')
        revalidatePath('/dashboard')

        return {
            success: true,
            data: result,
            message: 'Request marked as completed',
        }
    } catch (error) {
        console.error('Error marking request as completed:', error)

        if (error instanceof Error) {
            return { success: false, error: error.message }
        }

        return { success: false, error: 'Failed to mark request as completed' }
    }
}

export async function deletePaymentRequest(id: string) {
    try {
        const session = await auth()

        if (!session?.user) {
            return { success: false, error: 'Unauthorized' }
        }

        const request = await prisma.paymentRequest.findUnique({
            where: { id },
        })

        if (!request) {
            return { success: false, error: 'Payment request not found' }
        }

        // Only allow deletion by owner or the creator if status is PENDING
        const canDelete =
            session.user.role === 'OWNER' ||
            (request.createdById === session.user.id && request.status === PaymentRequestStatus.PENDING)

        if (!canDelete) {
            return { success: false, error: 'You cannot delete this request' }
        }

        await prisma.paymentRequest.delete({
            where: { id },
        })

        revalidatePath('/requests')
        revalidatePath('/dashboard')

        return { success: true, message: 'Payment request deleted' }
    } catch (error) {
        console.error('Error deleting payment request:', error)
        return { success: false, error: 'Failed to delete payment request' }
    }
}
