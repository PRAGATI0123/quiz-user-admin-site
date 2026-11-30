// Card wrapper for each form on the Edit Profile pages (user and admin)
export default function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 rounded-2xl border border-primary-100 border-l-4 border-l-primary-500 bg-white p-6 shadow-sm shadow-primary-100 md:grid-cols-3">
      <div>
        <h2 className="font-bold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <div className="md:col-span-2">{children}</div>
    </section>
  );
}
