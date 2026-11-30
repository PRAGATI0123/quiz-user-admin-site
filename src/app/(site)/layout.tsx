import Navbar from "@/components/Navbar";

// Layout for the user-facing site: home, signup, login, quiz, My Profile (/dashboard).
// "(site)" is a route group, so it is not part of the URL.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10">{children}</main>
    </>
  );
}
