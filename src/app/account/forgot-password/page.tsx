import { AuthShell } from "../AuthShell";
import { ForgotForm } from "../AuthForms";

export const metadata = { title: "Reset your password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      intro="Enter the email on your account and we’ll send you a link to set a new password."
      crumbs={[{ label: "Account", href: "/account" }, { label: "Sign in", href: "/account/login" }, { label: "Reset password" }]}
    >
      <ForgotForm />
    </AuthShell>
  );
}
