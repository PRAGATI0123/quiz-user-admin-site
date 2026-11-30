import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin-session";
import AuthCard from "@/components/AuthCard";
import AdminLoginForm from "./components/AdminLoginForm";

// Hidden page: not linked anywhere, reached only by typing /admin/login
export const metadata: Metadata = {
  title: "Admin Login | QuizApp",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await getCurrentAdmin()) redirect("/admin/dashboard");

  return (
    <AuthCard title="Admin login" subtitle="Log in with your admin username and password.">
      <AdminLoginForm />
    </AuthCard>
  );
}
