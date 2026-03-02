import { RegisterForm } from "@/components/features/auth/register-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Daftar — Cakrawala EduLab",
  description: "Buat akun baru di Cakrawala EduLab",
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <RegisterForm />
    </div>
  );
}
