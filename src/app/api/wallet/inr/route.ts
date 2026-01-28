import { NextRequest, NextResponse } from 'next/server';
import { getINRBalance } from '@/actions/wallet';

export async function GET(req: NextRequest) {
  const result = await getINRBalance();
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result.data);
}
