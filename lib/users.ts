import { createSupabaseClient } from "@/lib/supabaseClient";

export type AppUser = {
  id: string;
  name: string;
  email: string;
};

export async function getUsers(): Promise<AppUser[]> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("app_users")
    .select("id, name, email")
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}
