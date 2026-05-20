import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";

export type Project = {
  id: string;
  name: string;
  url: string;
  description: string | null;
  created_by: string | null;
  status: string;
  invite_token: string | null;
  checklist_checked_ids: string[];
  created_at: string;
};

export function useProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    if (!user) {
      setProjects([]);
      setLoading(false);
      return;
    }
    setError(null);
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from("projects")
      .select("*")
      .eq("created_by", user.id)
      .order("created_at", { ascending: false });

    if (queryError) {
      setError(queryError.message);
      setProjects([]);
    } else {
      setProjects((data as Project[]) ?? []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  return { projects, loading, error, refetch: fetchProjects };
}
