"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

interface AuthGuardProps {
  requireAdmin?: boolean;
  children: React.ReactNode;
}

export default function AuthGuard({ requireAdmin = false, children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/admin")}`);
    }
  }, [isPending, session, pathname, router]);

  if (isPending || !session) {
    return (
      <div className="min-h-screen grid place-items-center text-sm font-mono text-[#4b5259]">
        Verificando sesión segura...
      </div>
    );
  }

  const userRole = (session.user as { role?: string }).role;
  if (requireAdmin && userRole !== "admin") {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="bg-white rounded-2xl border border-black/10 p-8 max-w-md text-center space-y-4">
          <h1 className="text-2xl">Acceso restringido</h1>
          <p className="text-sm text-[#4b5259] font-medium">
            La Torre de Control es exclusiva para administradores de <strong>Cosa Pública</strong>.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/portal/horacio"
              className="px-4 py-2 rounded-xl bg-[#047857] text-white text-sm font-bold"
            >
              Ir a mi Portal →
            </Link>
            <button
              onClick={async () => {
                await authClient.signOut();
                router.push("/login");
              }}
              className="px-4 py-2 rounded-xl border border-black/15 text-sm font-bold cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
