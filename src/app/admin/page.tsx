export default function AdminPage() {
  return (
    <section aria-labelledby="admin-title">
      <p className="font-mono text-sm text-emerald-300">ADMIN / DASHBOARD</p>
      <h1 id="admin-title" className="mt-3 text-4xl font-semibold">
        Portfolio administration
      </h1>
      <p className="mt-5 max-w-2xl leading-7 text-zinc-400">
        Authentication is active. Content-management features will be added in
        their corresponding roadmap phases.
      </p>
    </section>
  );
}
