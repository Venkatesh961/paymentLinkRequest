import { z } from 'zod'

// Auth Validation Schemas
export const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number')
        .regex(/[@$!%*?&#]/, 'Password must contain at least one special character'),
    role: z.enum(['OWNER', 'COWORKER']).default('COWORKER'),
    adminId: z.string().cuid().optional(), // Only for coworkers
})

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
})

// Payment Request Validation Schemas
export const createPaymentRequestSchema = z.object({
    clientName: z.string().min(1, 'Client name is required').max(255),
    description: z.string().min(1, 'Description is required').max(1000),
    currency: z.enum(['USD', 'GBP', 'EUR'], {
        required_error: 'Please select a currency',
    }),
    amount: z
        .string()
        .optional()
        .refine(
            (val) => {
                if (!val || val === '') return true
                const num = parseFloat(val)
                return !isNaN(num) && num > 0
            },
            { message: 'Amount must be a positive number' }
        ),
})

export const addPaymentLinkSchema = z.object({
    requestId: z.string().cuid(),
    payoneerPaymentLink: z.string().url('Please enter a valid URL'),
})

export const updateRequestStatusSchema = z.object({
    requestId: z.string().cuid(),
    status: z.enum(['PENDING', 'LINK_GENERATED', 'COMPLETED']),
})

export const markRequestCompletedSchema = z.object({
    requestId: z.string().cuid(),
})

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type CreatePaymentRequestInput = z.infer<typeof createPaymentRequestSchema>
export type AddPaymentLinkInput = z.infer<typeof addPaymentLinkSchema>
export type UpdateRequestStatusInput = z.infer<typeof updateRequestStatusSchema>
export type MarkRequestCompletedInput = z.infer<typeof markRequestCompletedSchema>
