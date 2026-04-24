import { AppointmentsList } from "@/components/cases/appointments-list";
import { CommunicationsList } from "@/components/cases/communications-list";
import { DocumentsList } from "@/components/cases/documents-list";
import { CaseEditForm } from "@/components/forms/case-edit-form";
import { AppointmentForm } from "@/components/forms/appointment-form";
import { CommunicationForm } from "@/components/forms/communication-form";
import { DocumentUploadForm } from "@/components/forms/document-upload-form";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { CaseSummaryCard } from "@/components/cases/case-summary-card";
import { CaseTimeline } from "@/components/timeline/case-timeline";
import { Card } from "@/components/ui/card";
import { getAssignableOwners } from "@/features/cases/assignment-options";
import { getCase } from "@/features/cases/case.service";
import { getCaseTimeline } from "@/features/cases/case-events.service";
import { mapTimelineEvent } from "@/features/timeline/timeline.mapper";

export default async function CaseDetailPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  const [item, events, users] = await Promise.all([
    getCase(caseId),
    getCaseTimeline(caseId),
    getAssignableOwners(),
  ]);

  if (!item) {
    notFound();
  }

  return (
    <div>
      <PageHeader title="Case detail" description="Operational history and current ownership." />
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-6">
          <CaseSummaryCard item={item} />
          <Card>
            <h2 className="text-lg font-semibold">Description</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm text-[var(--muted-foreground)]">{item.description}</p>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold">Update case</h2>
            <div className="mt-4">
              <CaseEditForm
                item={{
                  id: item.id,
                  title: item.title,
                  description: item.description,
                  severity: item.severity,
                  status: item.status,
                  ownerUserId: item.ownerUserId,
                  reportedDate: item.reportedDate,
                }}
                users={users}
              />
            </div>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold">Communications</h2>
            <div className="mt-4">
              <CommunicationForm caseId={item.id} />
            </div>
            <div className="mt-6">
              <CommunicationsList items={item.communications} />
            </div>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold">Appointments</h2>
            <div className="mt-4">
              <AppointmentForm caseId={item.id} />
            </div>
            <div className="mt-6">
              <AppointmentsList items={item.appointments} />
            </div>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold">Photos and documents</h2>
            <div className="mt-4">
              <DocumentUploadForm caseId={item.id} />
            </div>
            <div className="mt-6">
              <DocumentsList items={item.documents} />
            </div>
          </Card>
        </div>
        <Card>
          <h2 className="text-lg font-semibold">Timeline</h2>
          <div className="mt-4">
            <CaseTimeline events={events.map(mapTimelineEvent)} />
          </div>
        </Card>
      </div>
    </div>
  );
}
