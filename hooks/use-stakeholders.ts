import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Stakeholder, CreateStakeholderInput } from "@/types";

async function fetchStakeholders(params?: Record<string, string>): Promise<Stakeholder[]> {
  const searchParams = params ? new URLSearchParams(params).toString() : "";
  const res = await fetch(`/api/stakeholders${searchParams ? `?${searchParams}` : ""}`);
  if (!res.ok) throw new Error("Failed to fetch stakeholders");
  return res.json();
}

async function fetchStakeholder(id: string): Promise<Stakeholder> {
  const res = await fetch(`/api/stakeholders/${id}`);
  if (!res.ok) throw new Error("Failed to fetch stakeholder");
  return res.json();
}

async function createStakeholder(data: CreateStakeholderInput): Promise<Stakeholder> {
  const res = await fetch("/api/stakeholders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create stakeholder");
  return res.json();
}

async function updateStakeholder(id: string, data: Partial<CreateStakeholderInput>): Promise<Stakeholder> {
  const res = await fetch(`/api/stakeholders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update stakeholder");
  return res.json();
}

export function useStakeholders(params?: Record<string, string>) {
  return useQuery({
    queryKey: ["stakeholders", params],
    queryFn: () => fetchStakeholders(params),
  });
}

export function useStakeholder(id: string) {
  return useQuery({
    queryKey: ["stakeholder", id],
    queryFn: () => fetchStakeholder(id),
    enabled: !!id,
  });
}

export function useCreateStakeholder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createStakeholder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stakeholders"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateStakeholder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateStakeholderInput> }) =>
      updateStakeholder(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["stakeholders"] });
      qc.invalidateQueries({ queryKey: ["stakeholder", id] });
    },
  });
}
