import { AppShell } from "@/components/AppShell";
import { DocumentEditor } from "@/components/DocumentEditor";

type DocumentPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DocumentPage({ params }: DocumentPageProps) {
  const { id } = await params;

  return (
    <AppShell>
      <DocumentEditor documentId={id} />
    </AppShell>
  );
}
