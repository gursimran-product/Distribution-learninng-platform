import { NextResponse } from 'next/server';

/**
 * Uptime probe. Deliberately dependency-free: it must stay green even when
 * Supabase or Resend are down, so monitoring can distinguish "the app is gone"
 * from "a downstream service is degraded".
 */
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'scaile',
      timestamp: new Date().toISOString(),
    },
    { status: 200, headers: { 'cache-control': 'no-store' } },
  );
}
