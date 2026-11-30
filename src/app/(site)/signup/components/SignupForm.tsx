"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import type { FormState } from "@/types/form";
import { signup } from "../action";

export default function SignupForm() {
  const [state, formAction] = useActionState<FormState, FormData>(signup, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <Alert type="error">{state.error}</Alert>}

      <Input
        label="Username"
        name="username"
        autoComplete="username"
        placeholder="quizmaster"
        defaultValue={state.fields?.username}
        required
        minLength={3}
        maxLength={20}
      />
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
        autoComplete="new-password"
        placeholder="At least 6 characters"
        required
        minLength={6}
      />
      <Input
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        placeholder="Repeat your password"
        required
      />

      <SubmitButton fullWidth>Create account</SubmitButton>
    </form>
  );
}
