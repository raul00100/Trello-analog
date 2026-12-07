"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import { useNavigate } from "react-router-dom";
import { useSharedProvider } from "../../../shared/context/useSharedProvider";
import { getSupabaseClient } from "../../../shared/lib/supabaseClient";
import ChangeEmailSection from "./ChangeEmailSection";
import ChangePasswordSection from "./ChangePasswordSection";

export default function ProfilePage() {
  const { signOut } = useSharedProvider();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSignOutError(null);
    setIsSigningOut(true);
    try {
      await signOut();
      navigate("/", { replace: true });
    } catch (signOutError) {
      setSignOutError(
        signOutError instanceof Error
          ? signOutError.message
          : "Could not sign out.",
      );
      setIsSigningOut(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      try {
        const { data, error: userError } =
          await getSupabaseClient().auth.getUser();
        if (userError) throw userError;
        if (!data.user) throw new Error("No signed-in account was found.");
        if (active) setUser(data.user);
      } catch (loadError) {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your profile.",
        );
      }
    };

    void loadUser();
    return () => {
      active = false;
    };
  }, []);

  const fullName = user?.user_metadata.full_name;
  const metadataName = user?.user_metadata.name;
  const name =
    (typeof fullName === "string" && fullName.trim()) ||
    (typeof metadataName === "string" && metadataName.trim()) ||
    "Not provided";

  return (
    <main className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-6 px-4 py-7 text-white sm:px-6 sm:py-9 lg:px-8">
      <header className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-sky-200/25 bg-sky-300/10 text-sky-200">
          <AccountCircleIcon aria-hidden="true" fontSize="large" />
        </span>
        <div>
          <h2 className="text-2xl font-semibold sm:text-3xl">Profile</h2>
          <p className="mt-1 text-sm text-zinc-300 sm:text-base">
            Your account information.
          </p>
        </div>
      </header>

      <section
        aria-label="Profile information"
        className="rounded-2xl border border-white/30 bg-zinc-950/45 p-5 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-6"
      >
        {error ? (
          <p role="alert" className="text-sm text-red-200">
            Could not load your profile: {error}
          </p>
        ) : !user ? (
          <p role="status" className="text-sm text-zinc-300">
            Loading profile...
          </p>
        ) : (
          <dl className="grid gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="text-sm text-zinc-400">Name</dt>
              <dd className="mt-1 break-words font-medium text-white">
                {name}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-sm text-zinc-400">Email</dt>
              <dd className="mt-1 break-all font-medium text-white">
                {user.email ?? "Not provided"}
              </dd>
            </div>
          </dl>
        )}
        {signOutError && (
          <p role="alert" className="mt-5 text-sm text-red-200">
            Could not sign out: {signOutError}
          </p>
        )}
        <div className="mt-6 flex justify-end border-t border-white/15 pt-5">
          <button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={isSigningOut}
            className="inline-flex items-center gap-2 rounded-lg border border-red-300/30 bg-red-400/10 px-4 py-2 text-sm font-medium text-red-100 transition hover:bg-red-400/20 focus-visible:outline-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogoutIcon aria-hidden="true" fontSize="small" />
            {isSigningOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </section>

      {user && (
        <>
          <ChangeEmailSection
            currentEmail={user.email ?? ""}
            emailConfirmed={Boolean(user.email_confirmed_at)}
          />
          <ChangePasswordSection
            emailConfirmed={Boolean(user.email_confirmed_at)}
          />
        </>
      )}
    </main>
  );
}
