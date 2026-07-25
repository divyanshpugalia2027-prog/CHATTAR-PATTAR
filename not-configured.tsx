import { Database, ArrowRight } from "lucide-react";

export function NotConfigured() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="glass-strong w-full max-w-lg rounded-3xl p-8 shadow-glass">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient shadow-glow">
          <Database className="h-6 w-6 text-white" />
        </div>
        <h1 className="mt-5 text-xl font-bold">Connect your Supabase project</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The dashboard is ready — it just needs a database. Create a free Supabase
          project, run the included <code className="rounded bg-white/10 px-1">supabase/schema.sql</code>,
          then add your keys to <code className="rounded bg-white/10 px-1">.env.local</code>.
        </p>
        <ol className="mt-5 space-y-2.5 text-sm">
          {[
            "Create a project at supabase.com",
            "SQL Editor → paste supabase/schema.sql → Run",
            "Project Settings → API → copy URL + anon key",
            "Add them to .env.local and restart the server",
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold">
                {i + 1}
              </span>
              <span className="text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>
        <a
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-medium text-white shadow-glow hover:brightness-110"
        >
          Open Supabase <ArrowRight className="h-4 w-4" />
        </a>
        <p className="mt-4 text-xs text-muted-foreground">
          Full step-by-step instructions are in the project README.
        </p>
      </div>
    </div>
  );
}
