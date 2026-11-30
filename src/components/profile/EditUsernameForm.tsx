"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import type { FormAction, FormState } from "@/types/form";
import SettingsSection from "./SettingsSection";

// Shared by the user and admin Edit Profile pages (and editing another admin);
// each passes its own server action
export default function EditUsernameForm({
  currentUsername,
  action,
  description = "This is the name shown on your profile.",
}: {
  currentUsername: string;
  action: FormAction;
  description?: string;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});

  return (
    <SettingsSection title="Username" description={description}>
      <form action={formAction} className="space-y-4">
        {state.error && <Alert type="error">{state.error}</Alert>}
        {state.success && <Alert type="success">{state.success}</Alert>}
        <Input
          label="New username"
          name="username"
          autoComplete="username"
          defaultValue={state.fields?.username ?? currentUsername}
          required
          minLength={3}
          maxLength={20}
        />
        <SubmitButton>Save username</SubmitButton>
      </form>
    </SettingsSection>
  );
}
