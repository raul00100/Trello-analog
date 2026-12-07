"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../shared/components/ui/card";
import { Input } from "../../../shared/components/ui/input";
import { Label } from "../../../shared/components/ui/label";
import { Button } from "../../../shared/components/ui/button";
import { getSupabaseClient } from "../../../shared/lib/supabaseClient";
import { validatePassword } from "../model/authValidation";

type RecoverySessionState = "checking" | "ready" | "missing" | "error";

export default function PasswordResetPage() {
  const navigate = useNavigate();
  const [sessionState, setSessionState] =
    useState<RecoverySessionState>("checking");
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const { data, error } = await getSupabaseClient().auth.getSession();
        if (error) throw error;
        if (active) setSessionState(data.session ? "ready" : "missing");
      } catch (error) {
        if (!active) return;
        setSessionError(
          error instanceof Error
            ? error.message
            : "Could not verify the password reset link.",
        );
        setSessionState("error");
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const passwordError = validatePassword(password);
    if (passwordError) {
      setErrorMessage(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await getSupabaseClient().auth.updateUser({ password });
      if (error) throw error;
      setPassword("");
      setConfirmPassword("");
      setIsComplete(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not reset your password. Request a new reset link.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="dark flex min-h-svh items-center justify-center bg-background p-6 text-foreground md:p-10">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <CardTitle className="text-xl">Choose a new password</CardTitle>
          <CardDescription>
            {sessionState === "checking"
              ? "Verifying your password reset link..."
              : isComplete
                ? "Your password has been updated."
                : "Enter and confirm your new password."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sessionState === "checking" ? (
            <p role="status" className="text-center text-sm text-muted-foreground">
              Please wait...
            </p>
          ) : sessionState === "error" ? (
            <div className="flex flex-col gap-4">
              <p role="alert" className="text-sm text-destructive">
                Could not verify the reset link: {sessionError}
              </p>
              <Button type="button" onClick={() => navigate("/", { replace: true })}>
                Back to sign in
              </Button>
            </div>
          ) : sessionState === "missing" ? (
            <div className="flex flex-col gap-4">
              <p role="alert" className="text-sm text-destructive">
                This reset link is invalid or expired. Request a new one.
              </p>
              <Button type="button" onClick={() => navigate("/", { replace: true })}>
                Back to sign in
              </Button>
            </div>
          ) : isComplete ? (
            <div className="flex flex-col gap-4">
              <p role="status" className="text-center text-sm text-emerald-600">
                You can now continue using your account.
              </p>
              <Button type="button" onClick={() => navigate("/", { replace: true })}>
                Continue
              </Button>
            </div>
          ) : (
            <form className="flex flex-col gap-5" onSubmit={(event) => void handleSubmit(event)}>
              <div className="grid gap-2">
                <Label htmlFor="reset-password">New password</Label>
                <Input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={128}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="reset-confirm-password">
                  Confirm new password
                </Label>
                <Input
                  id="reset-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={128}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your password again"
                />
              </div>
              {errorMessage && (
                <p role="alert" className="text-sm text-destructive">
                  {errorMessage}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update password"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
