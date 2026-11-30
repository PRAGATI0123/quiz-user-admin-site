// What every server action returns to its form (used with React's useActionState)
export interface FormState {
  error?: string;
  success?: string;
  /** Values the user typed, sent back so the form keeps them after an error */
  fields?: Record<string, string>;
}

/** A server action used with useActionState */
export type FormAction = (prevState: FormState, formData: FormData) => Promise<FormState>;
