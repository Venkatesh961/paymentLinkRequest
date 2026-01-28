import { prisma } from '@/lib/db';
import { UserRole } from '@prisma/client';

export async function getAdminUsers() {
  return prisma.user.findMany({
    where: { role: UserRole.OWNER },
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  });
}
