import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/require-role";
import { MenuSecciones } from "@/components/caja/menu-secciones";
import { CompararView } from "@/components/caja/comparar/comparar-view";
import { LinkPendingSpinner } from "@/components/link-pending-spinner";

export default async function CompararMesesPage() {
  const actor = await requireAdmin();
  if (!actor) {
    redirect("/caja");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Link href="/caja" aria-label="Volver al Resumen" className="inline-flex size-10 items-center md:hidden">
            <ArrowLeft className="size-5" aria-hidden="true" />
            <LinkPendingSpinner />
          </Link>
          <h1 className="text-xl font-semibold">Comparar meses</h1>
        </div>
        <MenuSecciones isAdmin />
      </div>
      <CompararView />
    </div>
  );
}
