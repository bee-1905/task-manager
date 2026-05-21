import { AuthForm } from "@/components/auth/AuthForm";

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <AuthForm mode="register" />
    </main>
  );
}
