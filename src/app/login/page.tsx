"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, ArrowRight, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [checking, setChecking] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/bootstrap", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { needsBootstrap?: boolean }) => {
        setNeedsBootstrap(Boolean(d.needsBootstrap));
      })
      .catch(() => null)
      .finally(() => setChecking(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (needsBootstrap) {
        const res = await authClient.signUp.email({
          name: name.trim() || "Admin Cosa Pública",
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "No se pudo crear la cuenta.");
          setLoading(false);
          return;
        }
        await fetch("/api/auth/bootstrap", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        router.push("/admin");
        router.refresh();
      } else {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(res.error.message || "Email o contraseña incorrectos.");
          setLoading(false);
          return;
        }
        router.push(nextPath);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de autenticación");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#1d4ed8] p-8 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="flex items-center gap-2 font-black text-xs uppercase tracking-wider">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1d4ed8]" />
            Cosa Pública OS
          </Link>
          <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#1d4ed8]/10 text-[#1d4ed8]">
            Better Auth
          </span>
        </div>

        {checking ? (
          <div className="py-12 text-center text-sm font-mono text-[#4b5259]">
            Verificando estado de autenticación...
          </div>
        ) : (
          <>
            {needsBootstrap ? (
              <div className="mb-6">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#047857]/10 text-[#047857] mb-3">
                  <Sparkles className="w-3.5 h-3.5" /> Primera vez · Bootstrap
                </span>
                <h1 className="text-3xl leading-tight">Crear Super-Admin</h1>
                <p className="text-sm text-[#4b5259] mt-1.5 font-medium">
                  Creá tu cuenta principal de <strong>Cosa Pública</strong>. Solo se habilita una vez
                  para el primer administrador.
                </p>
              </div>
            ) : (
              <div className="mb-6">
                <div className="w-11 h-11 rounded-xl bg-[#1d4ed8]/10 text-[#1d4ed8] grid place-items-center mb-3">
                  <Lock className="w-5 h-5" />
                </div>
                <h1 className="text-3xl leading-tight">Iniciar sesión</h1>
                <p className="text-sm text-[#4b5259] mt-1.5 font-medium">
                  Ingresá a tu Torre de Control o a tu Portal Privado de campaña.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {needsBootstrap && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#4b5259] mb-1">
                    Tu nombre
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Charlie / Cosa Pública"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm font-medium"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#4b5259] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#4b5259] mb-1">
                  Contraseña (mín. 8 caracteres)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={8}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-sm font-medium"
                  required
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1d4ed8] text-white text-sm font-bold hover:bg-[#1e40af] disabled:opacity-50 transition cursor-pointer"
              >
                {needsBootstrap ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    {loading ? "Creando Super-Admin..." : "Crear cuenta Super-Admin"}
                  </>
                ) : (
                  <>
                    {loading ? "Ingresando..." : "Entrar"}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </>
        )}

        <div className="mt-6 pt-4 border-t border-black/10 text-center">
          <a
            href="/presentacion.html"
            className="text-xs font-bold text-[#4b5259] hover:text-black"
          >
            Ver Presentación Ejecutiva pública ↗
          </a>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid place-items-center text-sm font-mono text-[#4b5259]">
          Cargando login...
        </div>
      }
    >
      <LoginInner />
    </Suspense>
  );
}
