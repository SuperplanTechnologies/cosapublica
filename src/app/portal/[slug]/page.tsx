"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import PortalWorkspace from "@/components/PortalWorkspace";

function PortalPageInner() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const impersonating = searchParams.get("impersonate") === "1";

  return <PortalWorkspace slug={params.slug} impersonating={impersonating} />;
}

export default function PoliticianPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid place-items-center text-sm font-mono text-[#4b5259]">
          Cargando portal...
        </div>
      }
    >
      <PortalPageInner />
    </Suspense>
  );
}
