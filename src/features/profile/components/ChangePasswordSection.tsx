"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Input } from "../../../shared/components/ui/input";
import { getSupabaseClient } from "../../../shared/lib/supabaseClient";
import { validatePassword } from "../../auth/model/authValidation";

export default function ChangePasswordSection() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);

    const validationError = validatePassword(newPassword);
    if (validationError) {
      setPasswordError(validationError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const { error } =
        await getSupabaseClient().auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Your password has been updated.");
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Could not update your password.",
      );
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const toggleForm = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (!nextOpen) {
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError(null);
      setPasswordMessage(null);
    }
  };

  return (
    <section
      aria-labelledby="change-password-title"
      className="rounded-2xl border border-white/30 bg-zinc-950/45 p-5 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-6"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="change-password-form"
        onClick={toggleForm}
        disabled={isUpdatingPassword}
        className="flex w-full items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>
          <span
            id="change-password-title"
            className="block text-lg font-semibold"
          >
            Change password
          </span>
        </span>
        <ExpandMoreIcon
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="change-password-form"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <form
              className="grid gap-4 pt-5 sm:grid-cols-2"
              onSubmit={(event) => void handlePasswordChange(event)}
            >
              <label className="grid gap-2 text-sm text-zinc-200">
                New password
                <Input
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={128}
                  required
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="border-white/30 bg-black/30 text-white"
                />
              </label>
              <label className="grid gap-2 text-sm text-zinc-200">
                Confirm new password
                <Input
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={128}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="border-white/30 bg-black/30 text-white"
                />
              </label>
              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <div aria-live="polite">
                  {passwordError && (
                    <p role="alert" className="text-sm text-red-200">
                      {passwordError}
                    </p>
                  )}
                  {passwordMessage && (
                    <p role="status" className="text-sm text-emerald-200">
                      {passwordMessage}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-sky-200/30 bg-sky-300/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-300/20 focus-visible:outline-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isUpdatingPassword ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
