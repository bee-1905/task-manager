import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <AuthForm mode="login" />
    </main>
  );
}
