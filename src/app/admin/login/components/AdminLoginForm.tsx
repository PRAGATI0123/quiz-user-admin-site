"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import type { FormState } from "@/types/form";
import { adminLogin } from "../action";

export default function AdminLoginForm() {
  const [state, formAction] = useActionState<FormState, FormData>(adminLogin, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <Alert type="error">{state.error}</Alert>}

      <Input
        label="Admin username"
        name="username"
        autoComplete="username"
        placeholder="admin"
        defaultValue={state.fields?.username}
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

      <SubmitButton fullWidth>Log in as admin</SubmitButton>
    </form>
  );
}
