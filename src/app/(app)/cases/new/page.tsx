import { PageHeader } from "@/components/layout/page-header";
import { CaseCreateForm } from "@/components/forms/case-create-form";
import { Card } from "@/components/ui/card";
import { getAssignableOwners } from "@/features/cases/assignment-options";
import { prisma } from "@/lib/prisma";

export default async function NewCasePage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialPlotId = typeof params?.plotId === "string" ? params.plotId : undefined;
  const [plots, users] = await Promise.all([
    prisma.plot.findMany({
      orderBy: [{ site: { name: "asc" } }, { plotNumber: "asc" }],
      include: { site: true, _count: { select: { cases: true } } },
    }),
    getAssignableOwners(),
  ]);

  return (
    <div>
      <PageHeader title="New case" description="Create a new aftercare case against a plot." />
      <Card>
        <CaseCreateForm plots={plots} users={users} initialPlotId={initialPlotId} />
      </Card>
    </div>
  );
}
