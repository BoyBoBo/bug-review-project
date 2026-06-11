// ============================================================
// Login Page
// ============================================================

import { AuthProvider } from "@/components/AuthProvider";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginForm />
    </AuthProvider>
  );
}
