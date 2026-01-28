'use server'

import { prisma } from '@/lib/db'
import { registerSchema, type RegisterInput } from '@/lib/validations'
import bcrypt from 'bcryptjs'
import { UserRole } from '@prisma/client'

export async function registerUser(data: RegisterInput) {
    try {
        // Validate input
        const validated = registerSchema.parse(data)

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: validated.email },
        })

        if (existingUser) {
            return {
                success: false,
                error: 'A user with this email already exists',
            }
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(validated.password, 10)


        // Create user (set adminId for coworkers)
        const user = await prisma.user.create({
            data: {
                name: validated.name,
                email: validated.email,
                password: hashedPassword,
                role: validated.role as UserRole,
                adminId: validated.role === 'COWORKER' ? validated.adminId : undefined,
            },
        })

        // Only create wallet for OWNER
        if (validated.role === 'OWNER') {
            await prisma.wallet.create({
                data: {
                    userId: user.id,
                },
            })
        }

        return {
            success: true,
            message: 'Account created successfully. Please log in.',
        }
    } catch (error) {
        console.error('Registration error:', error)

        if (error instanceof Error) {
            return {
                success: false,
                error: error.message,
            }
        }

        return {
            success: false,
            error: 'An error occurred during registration',
        }
    }
}
