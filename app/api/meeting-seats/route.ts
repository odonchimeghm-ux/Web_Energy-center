// GET /api/meeting-seats — бүлгийн уулзалтын огноо бүрийн төлөгдсөн бүртгэлийн тоо.
// Маягт (components/meeting/RegisterForm.tsx) дүүрсэн огноог «Дүүрсэн» гэж харуулна.
// Хэний бүртгүүлснийг биш, зөвхөн тоог өгнө.
import { json, methodNotAllowed } from '@/lib/api';
import { MEETING_CAPACITY } from '@/lib/catalog';
import { meetingSeatsTaken } from '@/lib/meeting-seats';
import { hasServiceKey } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!hasServiceKey()) return json({ capacity: MEETING_CAPACITY, taken: {} });
  try {
    return json({ capacity: MEETING_CAPACITY, taken: await meetingSeatsTaken() });
  } catch (err) {
    console.error('meeting-seats', err instanceof Error ? err.message : err);
    return json({ capacity: MEETING_CAPACITY, taken: {} });
  }
}

export const POST = () => methodNotAllowed('GET');
