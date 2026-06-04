"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { forgotPasswordSchema } from "@/lib/validations";
import { requestPasswordReset, resetPassword } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [loading, setLoading] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const emailForm = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onRequestReset = async (data: { email: string }) => {
    setLoading(true);
    const result = await requestPasswordReset(data);
    setLoading(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message);
    if ("resetUrl" in result && result.resetUrl) setResetUrl(result.resetUrl);
  };

  const onReset = async () => {
    if (!token) return;
    setLoading(true);
    const result = await resetPassword({ token, password, confirmPassword });
    setLoading(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message);
  };

  if (token) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Reset Password</CardTitle>
          <CardDescription>Enter your new password</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>New Password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <Label>Confirm Password</Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button className="w-full" onClick={onReset} disabled={loading}>
            Update Password
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Forgot Password</CardTitle>
        <CardDescription>We will generate a reset link for your account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={emailForm.handleSubmit(onRequestReset)} className="space-y-4">
          <div>
            <Label>Email</Label>
            <Input type="email" {...emailForm.register("email")} />
            {emailForm.formState.errors.email && (
              <p className="text-xs text-red-400">{emailForm.formState.errors.email.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            Send Reset Link
          </Button>
        </form>
        {resetUrl && (
          <div className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs break-all">
            <p className="mb-1 font-medium text-emerald-400">Dev reset link:</p>
            <a href={resetUrl} className="text-emerald-300 hover:underline">
              {resetUrl}
            </a>
          </div>
        )}
        <p className="mt-4 text-center text-sm">
          <Link href="/login" className="text-emerald-400 hover:underline">
            Back to login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function ForgotPasswordPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <Suspense fallback={<div className="text-center text-sm">Loading...</div>}>
        <ForgotPasswordForm />
      </Suspense>
    </motion.div>
  );
}
