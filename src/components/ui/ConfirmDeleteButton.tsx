"use client";

import { useActionState } from "react";
import type { FormAction, FormState } from "@/types/form";

// Small "Delete" button that asks for confirmation, then runs a server action.
// Pass an action with the id already bound, e.g. deleteUser.bind(null, user.id)
export default function ConfirmDeleteButton({
  action,
  confirmMessage,
  label = "Delete",
}: {
  action: FormAction;
  confirmMessage: string;
  label?: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
      className="flex flex-col items-end gap-1"
    >
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-danger-50 px-3 py-1.5 text-xs font-bold text-danger-700 transition-colors hover:bg-danger-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Deleting…" : label}
      </button>
      {state.error && <p className="text-xs font-medium text-danger-700">{state.error}</p>}
    </form>
  );
}
