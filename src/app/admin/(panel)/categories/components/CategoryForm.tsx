"use client";

import { useActionState } from "react";
import Link from "next/link";
import Input, { fieldClassName } from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import { buttonClasses } from "@/components/ui/Button";
import SubmitButton from "@/components/ui/SubmitButton";
import type { FormAction, FormState } from "@/types/form";

// Used to add a category (/admin/categories/new) and to edit one (/admin/categories/<id>)
export default function CategoryForm({
  action,
  initialName = "",
  initialDescription = "",
  submitLabel,
  cancelHref = "/admin/categories",
}: {
  action: FormAction;
  initialName?: string;
  initialDescription?: string;
  submitLabel: string;
  /** Where "Cancel" goes back to, without saving */
  cancelHref?: string;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <Alert type="error">{state.error}</Alert>}
      {state.success && <Alert type="success">{state.success}</Alert>}

      <Input
        label="Category name"
        name="name"
        placeholder="e.g. Science"
        defaultValue={state.fields?.name ?? initialName}
        required
        minLength={2}
        maxLength={40}
      />

      <div>
        <label htmlFor="category-description" className="mb-1.5 block text-sm font-medium text-slate-700">
          Description <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="category-description"
          name="description"
          rows={2}
          maxLength={200}
          placeholder="What kind of questions go in this category?"
          defaultValue={state.fields?.description ?? initialDescription}
          className={fieldClassName}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <SubmitButton>{submitLabel}</SubmitButton>
        <Link href={cancelHref} className={buttonClasses("secondary")}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
