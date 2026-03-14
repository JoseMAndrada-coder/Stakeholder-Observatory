import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Interaction, CreateInteractionInput } from "@/types";

async function fetchInteractions(stakeholderId?: string): Promise<Interaction[]> {
  const url = stakeholderId
    ? `/api/interactions?stakeholderId=${stakeholderId}`
    : "/api/interactions";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch interactions");
  return res.json();
}

async function createInteraction(data: CreateInteractionInput): Promise<Interaction> {
  const res = await fetch("/api/interactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create interaction");
  return res.json();
}

export function useInteractions(stakeholderId?: string) {
  return useQuery({
    queryKey: ["interactions", stakeholderId],
    queryFn: () => fetchInteractions(stakeholderId),
  });
}

export function useCreateInteraction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createInteraction,
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["interactions"] });
      qc.invalidateQueries({ queryKey: ["stakeholder", data.stakeholderId] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
