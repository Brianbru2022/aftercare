import { PageHeader } from "@/components/layout/page-header";
import { SiteSetupForm } from "@/components/forms/site-setup-form";
import { Card } from "@/components/ui/card";

export default function NewSitePage() {
  return (
    <div>
      <PageHeader title="New site setup" description="Create a development, assign its Scottish council region, and generate the plot database in one step." />
      <Card>
        <SiteSetupForm />
      </Card>
    </div>
  );
}
