import { NextRequest, NextResponse } from 'next/server';
import { getAdminUsers } from '@/actions/admin';

export async function GET(req: NextRequest) {
  const admins = await getAdminUsers();
  return NextResponse.json(admins);
}
