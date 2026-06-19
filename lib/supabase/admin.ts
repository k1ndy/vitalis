import { createClient } from "@supabase/supabase-js";

/** Сервисный (service-role) клиент Supabase для серверных операций,
 *  которым нужно обходить RLS — например, активация Premium из webhook
 *  Finik, где нет пользовательской сессии. НИКОГДА не использовать на клиенте. */
export const hasAdmin = () =>
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

export function getAdmin() {
  if (!hasAdmin()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
