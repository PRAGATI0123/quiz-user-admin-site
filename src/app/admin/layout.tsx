import AdminHeader from "./components/AdminHeader";

// Layout for everything under /admin (login + panel). Uses its own header
// instead of the user navbar.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-10">{children}</main>
    </>
  );
}
