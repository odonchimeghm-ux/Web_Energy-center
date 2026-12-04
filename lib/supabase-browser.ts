'use client';

// Хөтөч дээрх Supabase клиент (нэг л удаа үүснэ). Нэвтрэлт localStorage-д хадгалагдах түлхүүр
// нь хуучин хуудсуудын (public/learn.js) клиенттэй ижил тул /nevtreh-ээр нэвтэрсэн хэрэглэгч
// энд ч нэвтэрсэн хэвээр байна.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from './supabase-config';

let client: SupabaseClient | null = null;

export function supabase() {
  client ??= createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true }
  });
  return client;
}
