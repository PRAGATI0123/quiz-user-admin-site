"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import type { FormState } from "@/types/form";
import { login } from "../action";

export default function LoginForm({ justRegistered }: { justRegistered: boolean }) {
  const [state, formAction] = useActionState<FormState, FormData>(login, {});

  return (
    <form action={formAction} className="space-y-4">
      {justRegistered && !state.error && <Alert type="success">Account created! Please log in.</Alert>}
      {state.error && <Alert type="error">{state.error}</Alert>}

      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        defaultValue={state.fields?.email}
        required
      />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="Your password"
        required
      />

      <SubmitButton fullWidth>Log in</SubmitButton>
    </form>
  );
}
