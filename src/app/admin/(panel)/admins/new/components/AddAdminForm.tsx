"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import type { FormState } from "@/types/form";
import { createAdmin } from "../action";

export default function AddAdminForm() {
  const [state, formAction] = useActionState<FormState, FormData>(createAdmin, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <Alert type="error">{state.error}</Alert>}
      {state.success && <Alert type="success">{state.success}</Alert>}

      <Input
        label="Username"
        name="username"
        autoComplete="off"
        placeholder="e.g. quiz_admin"
        defaultValue={state.fields?.username}
        required
        minLength={3}
        maxLength={20}
      />
      <p className="-mt-2 text-xs text-slate-500">
        3–20 characters: letters, numbers and _. Must be unique, because admins log in with it.
      </p>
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
        placeholder="Repeat the password"
        required
      />

      <SubmitButton>Add admin</SubmitButton>
    </form>
  );
}
