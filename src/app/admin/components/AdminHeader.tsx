// Top bar for the admin area. It has no links to the user site,
// so the admin side and the user side stay completely separate.
export default function AdminHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-primary-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-700 font-extrabold text-white shadow-md shadow-primary-700/30">
          Q
        </span>
        <span className="text-lg font-extrabold text-ink">
          Quiz<span className="text-primary-700">App</span>
        </span>
        <span className="rounded-full bg-accent-200 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-700">
          Admin
        </span>
      </div>
    </header>
  );
}
