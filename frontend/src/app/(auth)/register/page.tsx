"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/useAuth";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth.schema";
import { AuthField, AuthForm } from "../AuthForm";

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const submit = handleSubmit(async ({ name, email, password }) => {
    await registerUser({ name, email, password });
    router.push("/dashboard");
  });

  return (
    <AuthForm mode="register" onSubmit={submit} busy={isSubmitting}>
      <AuthField
        label="Nama lengkap" type="text" placeholder="Budi Santoso" autoComplete="name"
        error={errors.name?.message} {...register("name")}
      />
      <AuthField
        label="Email" type="email" placeholder="nama@email.com" autoComplete="email"
        error={errors.email?.message} {...register("email")}
      />
      <AuthField
        label="Password" type="password" placeholder="Minimal 8 karakter" autoComplete="new-password"
        error={errors.password?.message} {...register("password")}
      />
      <AuthField
        label="Konfirmasi password" type="password" placeholder="Ulangi password" autoComplete="new-password"
        error={errors.password_confirmation?.message} {...register("password_confirmation")}
      />
    </AuthForm>
  );
}
