import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth-context";
import type { Profile } from "../types/database";

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setProfile(data);
    }
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const updateDisplayName = async (displayName: string) => {
    if (!user) return { error: "Not authenticated" };

    const trimmed = displayName.trim();

    // Client-side validation (server enforces via CHECK constraint)
    if (trimmed.length < 1 || trimmed.length > 30) {
      return { error: "Display name must be 1–30 characters" };
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ display_name: trimmed })
      .eq("id", user.id);

    if (updateError) {
      // Handle unique constraint violation (Security Amendment Risk #6)
      if (updateError.code === "23505") {
        return { error: "That display name is already taken. Try a different one." };
      }
      return { error: updateError.message };
    }

    await fetch();
    return { error: null };
  };

  return {
    profile,
    isLoading,
    error,
    refetch: fetch,
    updateDisplayName,
  };
}
