import { AuthShell } from "../AuthShell";
import { RegisterForm } from "../AuthForms";

export const metadata = { title: "Create an account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell title="Create an account" intro="Save your details for a faster checkout and keep track of your orders." crumbs={[{ label: "Account", href: "/account" }, { label: "Create account" }]}>
      <RegisterForm />
    </AuthShell>
  );
}
