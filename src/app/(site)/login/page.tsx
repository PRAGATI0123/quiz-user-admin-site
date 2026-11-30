import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import AuthCard from "@/components/AuthCard";
import LoginForm from "./components/LoginForm";

export const metadata: Metadata = { title: "Login | QuizApp" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  if (await getCurrentUser()) redirect("/dashboard");

  const { registered } = await searchParams;

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to play quizzes and see your profile."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-primary-700 hover:text-primary-800"
          >
            Sign up
          </Link>
        </>
      }
    >
      <LoginForm justRegistered={registered === "1"} />
    </AuthCard>
  );
}
