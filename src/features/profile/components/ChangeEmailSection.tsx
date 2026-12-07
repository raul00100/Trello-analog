"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Input } from "../../../shared/components/ui/input";
import { getSupabaseClient } from "../../../shared/lib/supabaseClient";
import { validateEmail } from "../../auth/model/authValidation";

export default function ChangeEmailSection({
  currentEmail,
  emailConfirmed,
}: {
  currentEmail: string;
  emailConfirmed: boolean;
}) {
  const [newEmail, setNewEmail] = useState("");
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const emailError = validateEmail(newEmail);
    if (emailError) {
      setErrorMessage(emailError);
      return;
    }

    const normalizedEmail = newEmail.trim();
    if (normalizedEmail.toLowerCase() === currentEmail.toLowerCase()) {
      setErrorMessage(
        "Enter an email address different from your current one.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await getSupabaseClient().auth.updateUser(
        { email: normalizedEmail },
        { emailRedirectTo: `${window.location.origin}/profile` },
      );
      if (error) throw error;

      setPendingEmail(normalizedEmail);
      setNewEmail("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not request the email change.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setNewEmail("");
    setPendingEmail(null);
    setErrorMessage(null);
  };

  const toggleForm = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (!nextOpen) resetForm();
  };

  return (
    <section
      aria-labelledby="change-email-title"
      className="rounded-2xl border border-white/30 bg-zinc-950/45 p-5 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-6"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="change-email-form"
        onClick={toggleForm}
        disabled={isSubmitting}
        className="flex w-full items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>
          <span id="change-email-title" className="block text-lg font-semibold">
            Change email
          </span>
          <span className="mt-1 block text-sm text-zinc-400">
            Confirm the change using the links Supabase sends by email.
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
            id="change-email-form"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            {!emailConfirmed ? (
              <p className="pt-5 text-sm text-amber-200">
                Confirm your current email address before changing it.
              </p>
            ) : pendingEmail ? (
              <div className="grid gap-3 pt-5">
                <p role="status" className="text-sm text-emerald-200">
                  Supabase sent confirmation instructions for {pendingEmail}.
                  The address will change after the required links are
                  confirmed.
                </p>
                <p className="text-sm text-zinc-400">
                  With Secure email change enabled, Supabase may require
                  confirmation from both the current and new addresses.
                </p>
                <button
                  type="button"
                  onClick={resetForm}
                  className="justify-self-start text-sm text-sky-200 underline-offset-4 hover:underline"
                >
                  Request another email change
                </button>
              </div>
            ) : (
              <form
                className="grid gap-4 pt-5"
                onSubmit={(event) => void handleSubmit(event)}
              >
                <label className="grid gap-2 text-sm text-zinc-200">
                  New email address
                  <Input
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    value={newEmail}
                    onChange={(event) => setNewEmail(event.target.value)}
                    className="border-white/30 bg-black/30 text-white"
                  />
                </label>
                {errorMessage && (
                  <p role="alert" className="text-sm text-red-200">
                    {errorMessage}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-sky-200/30 bg-sky-300/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-300/20 focus-visible:outline-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Sending..."
                    : "Send email change confirmations"}
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
