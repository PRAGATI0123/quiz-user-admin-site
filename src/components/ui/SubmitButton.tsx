"use client";

import { useFormStatus } from "react-dom";
import Button from "@/components/ui/Button";

type SubmitButtonProps = Omit<React.ComponentProps<typeof Button>, "type" | "loading">;

// Submit button that shows a spinner while its <form>'s server action runs
export default function SubmitButton(props: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return <Button type="submit" loading={pending} {...props} />;
}
