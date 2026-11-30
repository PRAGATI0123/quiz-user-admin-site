"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import type { FormAction, FormState } from "@/types/form";
import SettingsSection from "./SettingsSection";

// Shared by the user and admin Edit Profile pages; each passes its own server action
export default function ChangePasswordForm({ action }: { action: FormAction }) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});

  return (
    <SettingsSection title="Password" description="Enter your current password to set a new one.">
      <form action={formAction} className="space-y-4">
        {state.error && <Alert type="error">{state.error}</Alert>}
        {state.success && <Alert type="success">{state.success}</Alert>}
        <Input
          label="Current password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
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
        <SubmitButton>Update password</SubmitButton>
      </form>
    </SettingsSection>
  );
}
