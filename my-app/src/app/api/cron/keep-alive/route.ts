import { NextRequest, NextResponse } from 'next/server';
import { requireCronSecret } from '@/lib/middleware/cronAuth';
import { query } from '@/lib/db';
import { handleApiError } from '@/lib/utils/apiResponse';

// Triggered by Vercel Cron (see vercel.json) once daily.
// Purpose: Supabase free-tier projects are paused after 7 days without
// activity. A real read against a real table through the pooler counts as
// database activity, so the project never goes idle.
export async function GET(req: NextRequest) {
  try {
    requireCronSecret(req);
    const { rows } = await query<{ tenants: string; now: string }>(
      `SELECT (SELECT count(*) FROM tenants) AS tenants, now() AS now`
    );
    return NextResponse.json({
      success: true,
      tenants: Number(rows[0]?.tenants ?? 0),
      dbTime: rows[0]?.now,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
