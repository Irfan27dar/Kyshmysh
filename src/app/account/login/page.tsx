import { AuthShell } from "../AuthShell";
import { LoginForm } from "../AuthForms";

export const metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell title="Sign in" intro="Welcome back. Sign in to see your orders and saved details." crumbs={[{ label: "Account", href: "/account" }, { label: "Sign in" }]}>
      <LoginForm />
    </AuthShell>
  );
}
