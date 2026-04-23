import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export type Project = {
  id: string;
  name: string;
  url: string;
  description: string | null;
  created_by: string | null;
  status: string;
  invite_token: string | null;
  created_at: string;
};

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setError(null);
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (queryError) {
      setError(queryError.message);
      setProjects([]);
    } else {
      setProjects((data as Project[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  return { projects, loading, error, refetch: fetchProjects };
}
