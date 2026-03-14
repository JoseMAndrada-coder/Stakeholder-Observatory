"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateStakeholder } from "@/hooks/use-stakeholders";
import { X } from "lucide-react";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  title: z.string().optional(),
  function: z.string().optional(),
  businessUnit: z.string().optional(),
  geography: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  influenceLevel: z.enum(["low", "medium", "high", "critical"]),
  interestLevel: z.enum(["low", "medium", "high"]),
  stance: z.enum(["supporter", "neutral", "blocker", "unknown"]),
  strategicPriority: z.enum(["low", "medium", "high", "critical"]),
  relationshipOwner: z.string().optional(),
  decisionRole: z
    .enum([
      "decision_maker",
      "influencer",
      "recommender",
      "executor",
      "observer",
    ])
    .optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface AddStakeholderModalProps {
  onClose: () => void;
}

export function AddStakeholderModal({ onClose }: AddStakeholderModalProps) {
  const { mutate, isPending } = useCreateStakeholder();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      influenceLevel: "medium",
      interestLevel: "medium",
      stance: "unknown",
      strategicPriority: "medium",
    },
  });

  const onSubmit = (data: FormData) => {
    mutate(data, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Add Stakeholder
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Create a new stakeholder profile
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Basic info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FormField label="Full Name *" error={errors.name?.message}>
                <input
                  {...register("name")}
                  placeholder="e.g. Diana Hartley"
                  className="form-input"
                />
              </FormField>
            </div>
            <FormField label="Title / Role" error={errors.title?.message}>
              <input
                {...register("title")}
                placeholder="e.g. Chief Operating Officer"
                className="form-input"
              />
            </FormField>
            <FormField label="Function" error={errors.function?.message}>
              <input
                {...register("function")}
                placeholder="e.g. Operations"
                className="form-input"
              />
            </FormField>
            <FormField
              label="Business Unit"
              error={errors.businessUnit?.message}
            >
              <input
                {...register("businessUnit")}
                placeholder="e.g. Corporate"
                className="form-input"
              />
            </FormField>
            <FormField label="Geography" error={errors.geography?.message}>
              <input
                {...register("geography")}
                placeholder="e.g. London"
                className="form-input"
              />
            </FormField>
            <FormField label="Email" error={errors.email?.message}>
              <input
                {...register("email")}
                type="email"
                placeholder="name@company.com"
                className="form-input"
              />
            </FormField>
            <FormField
              label="Relationship Owner"
              error={errors.relationshipOwner?.message}
            >
              <input
                {...register("relationshipOwner")}
                placeholder="e.g. Sarah Chen"
                className="form-input"
              />
            </FormField>
          </div>

          {/* Classification */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <FormField
              label="Influence Level"
              error={errors.influenceLevel?.message}
            >
              <select {...register("influenceLevel")} className="form-input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </FormField>
            <FormField
              label="Interest Level"
              error={errors.interestLevel?.message}
            >
              <select {...register("interestLevel")} className="form-input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </FormField>
            <FormField label="Current Stance" error={errors.stance?.message}>
              <select {...register("stance")} className="form-input">
                <option value="unknown">Unknown</option>
                <option value="supporter">Supporter</option>
                <option value="neutral">Neutral</option>
                <option value="blocker">Blocker</option>
              </select>
            </FormField>
            <FormField
              label="Strategic Priority"
              error={errors.strategicPriority?.message}
            >
              <select {...register("strategicPriority")} className="form-input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </FormField>
            <FormField
              label="Decision Role"
              error={errors.decisionRole?.message}
            >
              <select {...register("decisionRole")} className="form-input">
                <option value="">Select role…</option>
                <option value="decision_maker">Decision Maker</option>
                <option value="influencer">Influencer</option>
                <option value="recommender">Recommender</option>
                <option value="executor">Executor</option>
                <option value="observer">Observer</option>
              </select>
            </FormField>
          </div>

          {/* Notes */}
          <FormField label="Notes" error={errors.notes?.message}>
            <textarea
              {...register("notes")}
              rows={3}
              placeholder="Key context, relationship history, concerns…"
              className="form-input resize-none"
            />
          </FormField>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {isPending ? "Creating…" : "Add Stakeholder"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1.5">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
