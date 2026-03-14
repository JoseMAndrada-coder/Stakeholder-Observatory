import { StakeholderDetailClient } from "@/components/stakeholders/stakeholder-detail-client";

export default async function StakeholderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StakeholderDetailClient id={id} />;
}
