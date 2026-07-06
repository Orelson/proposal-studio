import ProposalHistoryClient from "@/components/ProposalHistoryClient";
import { listProposals } from "@/lib/repositories/proposals-repository";

export const dynamic = "force-dynamic";

export default function ProposalsListPage() {
  const proposals = listProposals();
  return <ProposalHistoryClient initialProposals={proposals} />;
}
