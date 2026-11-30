"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import SettingsSection from "@/components/profile/SettingsSection";
import type { FormAction, FormState } from "@/types/form";

// Set a new password for another admin. Unlike the "change my password" form,
// it doesn't ask for the current password.
export default function ResetPasswordForm({ action, username }: { action: FormAction; username: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});

  return (
    <SettingsSection title="Password" description={`Set a new password for ${username}.`}>
      <form action={formAction} className="space-y-4">
        {state.error && <Alert type="error">{state.error}</Alert>}
        {state.success && <Alert type="success">{state.success}</Alert>}
        <Input
          label="New password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          required
          minLength={6}
        />
        <Input
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
        />
        <SubmitButton>Set new password</SubmitButton>
      </form>
    </SettingsSection>
  );
}
