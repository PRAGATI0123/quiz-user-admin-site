"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import type { FormState } from "@/types/form";
import { updateEmail } from "../action";
import SettingsSection from "@/components/profile/SettingsSection";

export default function EditEmailForm({ currentEmail }: { currentEmail: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(updateEmail, {});

  return (
    <SettingsSection title="Email" description="The email address you use to log in.">
      <form action={formAction} className="space-y-4">
        {state.error && <Alert type="error">{state.error}</Alert>}
        {state.success && <Alert type="success">{state.success}</Alert>}
        <Input
          label="New email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.fields?.email ?? currentEmail}
          required
        />
        <SubmitButton>Save email</SubmitButton>
      </form>
    </SettingsSection>
  );
}
