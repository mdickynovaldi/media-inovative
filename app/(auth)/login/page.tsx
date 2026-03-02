import { LoginForm } from "@/components/features/auth/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk — Cakrawala EduLab",
  description: "Masuk ke akun Cakrawala EduLab Anda",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <LoginForm />
    </div>
  );
}
