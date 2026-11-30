import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuizApp",
  description: "Test your knowledge with quick quizzes",
};

// Bare HTML shell. The user site adds its navbar in app/(site)/layout.tsx,
// and the admin area has its own header in app/admin/layout.tsx.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
