"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import EditIcon from "@mui/icons-material/Edit";
import LogoutIcon from "@mui/icons-material/Logout";
import { useNavigate } from "react-router-dom";
import { useSharedProvider } from "../../../shared/context/useSharedProvider";
import { getSupabaseClient } from "../../../shared/lib/supabaseClient";
import { Button } from "../../../shared/components/ui/button";
import { Input } from "../../../shared/components/ui/input";
import { validateName } from "../../auth/model/authValidation";
import ChangeEmailSection from "./ChangeEmailSection";
import ChangePasswordSection from "./ChangePasswordSection";

export default function ProfilePage() {
  const { signOut } = useSharedProvider();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [isSavingName, setIsSavingName] = useState(false);

  const handleNameSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNameError(null);
    const validationError = validateName(nameInput);
    if (validationError) {
      setNameError(validationError);
      return;
    }

    setIsSavingName(true);
    try {
      const { data, error: updateError } =
        await getSupabaseClient().auth.updateUser({
          data: { full_name: nameInput.trim() },
        });
      if (updateError) throw updateError;
      if (!data.user) throw new Error("Could not load the updated profile.");
      setUser(data.user);
      setIsEditingName(false);
    } catch (updateError) {
      setNameError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update your name.",
      );
    } finally {
      setIsSavingName(false);
    }
  };

  const startEditingName = () => {
    setNameInput(name === "Not provided" ? "" : name);
    setNameError(null);
    setIsEditingName(true);
  };

  const cancelNameEdit = () => {
    setIsEditingName(false);
    setNameInput("");
    setNameError(null);
  };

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
    <main className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-8 px-4 py-7 text-white sm:px-6 sm:py-9 lg:px-8">
      <header className="flex items-start gap-5">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-sky-200/25 bg-sky-300/10 text-sky-200">
          <AccountCircleIcon sx={{ fontSize: 50 }} />
        </span>
        <div className="min-w-0 flex-1">
          {error ? (
            <p className="text-sm text-red-200">
              Could not load your profile: {error}
            </p>
          ) : !user ? (
            <p className="text-sm text-zinc-300">Loading profile...</p>
          ) : (
            <>
              <div className="flex min-h-11 items-center justify-between gap-3">
                {isEditingName ? (
                  <form
                    id="profile-name-form"
                    className="min-w-0 flex-1"
                    onSubmit={(event) => void handleNameSubmit(event)}
                  >
                    <Input
                      type="text"
                      autoComplete="name"
                      maxLength={100}
                      required
                      autoFocus
                      value={nameInput}
                      onChange={(event) => setNameInput(event.target.value)}
                      onFocus={(event) => {
                        const end = event.currentTarget.value.length;
                        event.currentTarget.setSelectionRange(end, end);
                      }}
                      className="h-auto max-w-sm rounded-none border-0 bg-transparent px-0 py-0 text-2xl font-semibold shadow-none outline-none ring-0 focus-visible:border-0 focus-visible:ring-0 sm:text-3xl md:text-3xl"
                    />
                  </form>
                ) : (
                  <div className="flex min-w-0 items-center gap-2">
                    <h2 className="break-words text-2xl font-semibold sm:text-3xl">
                      {name}
                    </h2>
                    <button
                      type="button"
                      onClick={startEditingName}
                      className="shrink-0 rounded p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
                    >
                      <EditIcon fontSize="small" />
                    </button>
                  </div>
                )}
                {isEditingName && (
                  <div className="flex shrink-0 gap-2">
                    <Button
                      type="submit"
                      form="profile-name-form"
                      size="sm"
                      className="h-11 px-3 text-sm sm:px-5"
                      disabled={isSavingName}
                    >
                      {isSavingName ? "Saving..." : "Save"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-11 px-3 text-sm sm:px-5"
                      onClick={cancelNameEdit}
                      disabled={isSavingName}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
              {isEditingName && nameError && (
                <p className="mt-2 text-sm text-red-200">{nameError}</p>
              )}
              <p className="mt-1 break-all text-sm text-zinc-300 sm:text-base">
                {user.email ?? "Not provided"}
              </p>
            </>
          )}
        </div>
      </header>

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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        {signOutError && (
          <p className="text-sm text-red-200">
            Could not sign out: {signOutError}
          </p>
        )}
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={isSigningOut}
          className="inline-flex items-center gap-3 self-end rounded-lg border border-red-300/30 bg-red-400/10 px-6 py-3 text-base font-medium text-red-100 transition hover:bg-red-400/20 focus-visible:outline-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <LogoutIcon fontSize="medium" />
          {isSigningOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </main>
  );
}
