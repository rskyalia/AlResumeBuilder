"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/useAuth";
import { loginSchema, type LoginInput } from "@/lib/validations/auth.schema";
import { AuthField, AuthForm } from "../AuthForm";

export default function LoginPage() {
  const { login } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const submit = handleSubmit(async (values) => {
    await login(values);
    window.location.replace("/dashboard");
  });

  return (
    <AuthForm mode="login" onSubmit={submit} busy={isSubmitting}>
      <AuthField
        label="Email" type="email" placeholder="nama@email.com" autoComplete="email"
        error={errors.email?.message} {...register("email")}
      />
      <AuthField
        label="Password" type="password" placeholder="Masukkan password" autoComplete="current-password"
        error={errors.password?.message} {...register("password")}
      />
    </AuthForm>
  );
}
