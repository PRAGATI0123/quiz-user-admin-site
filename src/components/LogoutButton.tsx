import SubmitButton from "@/components/ui/SubmitButton";

// Shared by the My Profile, Edit Profile and admin pages.
// Each page passes in the logout server action from its own action.ts.
export default function LogoutButton({ action }: { action: () => Promise<void> }) {
  return (
    <form action={action}>
      <SubmitButton variant="danger">Logout</SubmitButton>
    </form>
  );
}
