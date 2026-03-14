"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateInteraction } from "@/hooks/use-interactions";
import { format } from "date-fns";
import { X, MessageSquare } from "lucide-react";

const schema = z.object({
  date: z.string().min(1, "Date is required"),
  channel: z.enum([
    "meeting",
    "email",
    "slack",
    "teams",
    "call",
    "workshop",
    "informal",
  ]),
  type: z.enum([
    "one_to_one",
    "team_meeting",
    "steering_committee",
    "workshop",
    "update",
    "escalation",
    "check_in",
  ]),
  summary: z.string().min(5, "Please write a brief summary"),
  sentiment: z.enum(["positive", "neutral", "mixed", "negative"]),
  engagementQuality: z.enum(["low", "medium", "high"]),
  commitmentsMade: z.string().optional(),
  followUpDate: z.string().optional(),
  followUpStatus: z.enum(["none", "pending", "completed", "overdue"]),
  meetingOutcome: z.string().optional(),
  keyTopics: z.string().optional(), // comma-separated
});

type FormData = z.infer<typeof schema>;

interface Props {
  stakeholderId: string;
  stakeholderName: string;
  onClose: () => void;
}

export function InteractionLogModal({
  stakeholderId,
  stakeholderName,
  onClose,
}: Props) {
  const { mutate, isPending } = useCreateInteraction();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      channel: "meeting",
      type: "one_to_one",
      sentiment: "neutral",
      engagementQuality: "medium",
      followUpStatus: "none",
    },
  });

  const followUpStatus = watch("followUpStatus");

  const onSubmit = (data: FormData) => {
    mutate(
      {
        stakeholderId,
        date: data.date,
        channel: data.channel,
        type: data.type,
        summary: data.summary,
        sentiment: data.sentiment,
        engagementQuality: data.engagementQuality,
        commitmentsMade: data.commitmentsMade || undefined,
        followUpDate: data.followUpDate || undefined,
        followUpStatus: data.followUpStatus,
        meetingOutcome: data.meetingOutcome || undefined,
        keyTopics: data.keyTopics
          ? data.keyTopics
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-50">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Log Interaction
              </h2>
              <p className="text-xs text-slate-400">{stakeholderName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Date, Channel, Type row */}
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Date *" error={errors.date?.message}>
              <input
                {...register("date")}
                type="date"
                className="form-input"
              />
            </FormField>
            <FormField label="Channel *" error={errors.channel?.message}>
              <select {...register("channel")} className="form-input">
                <option value="meeting">Meeting</option>
                <option value="call">Call</option>
                <option value="email">Email</option>
                <option value="slack">Slack</option>
                <option value="teams">Teams</option>
                <option value="workshop">Workshop</option>
                <option value="informal">Informal</option>
              </select>
            </FormField>
            <FormField label="Type *" error={errors.type?.message}>
              <select {...register("type")} className="form-input">
                <option value="one_to_one">1:1</option>
                <option value="check_in">Check-in</option>
                <option value="team_meeting">Team Meeting</option>
                <option value="steering_committee">SteerCo</option>
                <option value="workshop">Workshop</option>
                <option value="update">Update</option>
                <option value="escalation">Escalation</option>
              </select>
            </FormField>
          </div>

          {/* Summary */}
          <FormField label="Summary *" error={errors.summary?.message}>
            <textarea
              {...register("summary")}
              rows={4}
              placeholder="What was discussed? What happened? What was the tone?"
              className="form-input resize-none"
            />
          </FormField>

          {/* Sentiment + Quality */}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Sentiment *" error={errors.sentiment?.message}>
              <select {...register("sentiment")} className="form-input">
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="mixed">Mixed</option>
                <option value="negative">Negative</option>
              </select>
            </FormField>
            <FormField
              label="Engagement Quality *"
              error={errors.engagementQuality?.message}
            >
              <select {...register("engagementQuality")} className="form-input">
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </FormField>
          </div>

          {/* Commitments */}
          <FormField
            label="Commitments Made"
            error={errors.commitmentsMade?.message}
          >
            <input
              {...register("commitmentsMade")}
              placeholder="What did you promise to do? What did they commit to?"
              className="form-input"
            />
          </FormField>

          {/* Follow-up */}
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Follow-up Status"
              error={errors.followUpStatus?.message}
            >
              <select {...register("followUpStatus")} className="form-input">
                <option value="none">None required</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </FormField>
            {followUpStatus !== "none" && (
              <FormField
                label="Follow-up Date"
                error={errors.followUpDate?.message}
              >
                <input
                  {...register("followUpDate")}
                  type="date"
                  className="form-input"
                />
              </FormField>
            )}
          </div>

          {/* Key topics */}
          <FormField label="Key Topics" error={errors.keyTopics?.message}>
            <input
              {...register("keyTopics")}
              placeholder="Comma-separated: budget, timeline, scope"
              className="form-input"
            />
          </FormField>

          {/* Outcome */}
          <FormField
            label="Meeting Outcome"
            error={errors.meetingOutcome?.message}
          >
            <input
              {...register("meetingOutcome")}
              placeholder="One-line outcome or decision made"
              className="form-input"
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
              {isPending ? "Saving…" : "Log Interaction"}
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
