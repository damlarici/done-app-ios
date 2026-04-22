import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth-context";
import type {
  Accomplishment,
  AccomplishmentInsert,
  AccomplishmentUpdate,
} from "../types/database";

// Generate a UUID v4 for idempotency (Security Amendment Risk #4)
function generateClientId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function useAccomplishments() {
  const { user } = useAuth();
  const [accomplishments, setAccomplishments] = useState<Accomplishment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("accomplishments")
      .select("*")
      .eq("user_id", user.id)
      .order("done_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setAccomplishments(data ?? []);
    }
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const add = async (input: Omit<AccomplishmentInsert, "client_id">) => {
    if (!user) return { error: "Not authenticated" };

    const clientId = generateClientId();

    const { error: insertError } = await supabase
      .from("accomplishments")
      .insert({
        user_id: user.id,
        client_id: clientId,
        title: input.title,
        note: input.note ?? null,
        done_at: input.done_at ?? new Date().toISOString(),
      });

    if (insertError) {
      // Handle idempotency constraint (duplicate client_id)
      if (insertError.code === "23505") {
        // Duplicate — not an error from user's perspective, just refetch
        await fetch();
        return { error: null };
      }
      return { error: insertError.message };
    }

    await fetch();
    return { error: null };
  };

  const update = async (id: string, updates: AccomplishmentUpdate) => {
    if (!user) return { error: "Not authenticated" };

    const { error: updateError } = await supabase
      .from("accomplishments")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id);

    if (updateError) {
      return { error: updateError.message };
    }

    await fetch();
    return { error: null };
  };

  const remove = async (id: string) => {
    if (!user) return { error: "Not authenticated" };

    const { error: deleteError } = await supabase
      .from("accomplishments")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (deleteError) {
      return { error: deleteError.message };
    }

    await fetch();
    return { error: null };
  };

  return {
    accomplishments,
    isLoading,
    error,
    refetch: fetch,
    add,
    update,
    remove,
  };
}
