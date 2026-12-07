"use client";

import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useThemes } from "../features/themes/model/themeStore";
import AuthPage from "../features/auth/components/AuthPage";
import PasswordResetPage from "../features/auth/components/PasswordResetPage";
import BoardPage from "../features/boardContent/components/BoardPage";
import SearchPage from "../features/search/components/SearchPage";
import ThemeSelector from "../features/themes/components/ThemeSelector";
import ProfilePage from "../features/profile/components/ProfilePage";
import HomePage from "./HomePage";
import { useSharedProvider } from "../shared/context/useSharedProvider";
import Error404 from "./Error404";
import NavPanel from "./panel/NavPanel";

export default function App() {
  const { pathname } = useLocation();
  const { authStatus, storageStatus, storageError, retryStorage, setMore } =
    useSharedProvider();
  const { currentTheme, themesOptions } = useThemes();

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) useThemes.setState({ currentTheme: savedTheme });
  }, []);

  if (pathname === "/reset-password") {
    return <PasswordResetPage />;
  }

  if (storageStatus === "error" && authStatus !== "signedIn") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-black px-6 text-center text-white">
        <p>Could not connect to your cloud storage.</p>
        <p className="max-w-2xl text-sm text-red-200">{storageError}</p>
        <button
          className="rounded border border-white px-4 py-2 hover:bg-white/20"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (authStatus === "loading") {
    return (
      <div className="flex min-h-svh items-center justify-center bg-black text-white">
        Checking your account...
      </div>
    );
  }

  if (authStatus === "signedOut") {
    return <AuthPage />;
  }

  if (storageStatus === "loading") {
    return (
      <div className="flex min-h-svh items-center justify-center bg-black text-white">
        Loading your boards...
      </div>
    );
  }

  if (storageStatus === "error") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-black px-6 text-center text-white">
        <p>Could not connect to your cloud storage.</p>
        <p className="max-w-2xl text-sm text-red-200">{storageError}</p>
        <button
          className="rounded border border-white px-4 py-2 hover:bg-white/20"
          onClick={retryStorage}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="pointer-events-auto absolute inset-0 z-0">
        {themesOptions.find((el) => el.name === currentTheme)?.theme}
      </div>
      <div className="relative z-10 flex h-dvh flex-col overflow-hidden">
        <div className="shrink-0">
          <NavPanel />
        </div>
        <Routes>
          <Route
            path="/"
            element={
              <div
                className="min-h-0 w-full flex-1 overflow-auto"
                onClick={() => setMore(false)}
              >
                <HomePage />
              </div>
            }
          />
          <Route
            path="/board/:id"
            element={
              <div
                className="min-h-0 w-full flex-1 overflow-auto"
                onClick={() => setMore(false)}
              >
                <BoardPage />
              </div>
            }
          />
          <Route
            path="/search"
            element={
              <div
                className="min-h-0 w-full flex-1 overflow-auto"
                onClick={() => setMore(false)}
              >
                <SearchPage />
              </div>
            }
          />
          <Route
            path="/theme"
            element={
              <div
                className="min-h-0 w-full flex-1 overflow-auto"
                onClick={() => setMore(false)}
              >
                <ThemeSelector />
              </div>
            }
          />
          <Route
            path="/profile"
            element={
              <div
                className="min-h-0 w-full flex-1 overflow-auto"
                onClick={() => setMore(false)}
              >
                <ProfilePage />
              </div>
            }
          />
          <Route path="/404" element={<Error404 />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {storageError && (
        <div
          role="alert"
          className="fixed bottom-3 right-3 z-50 rounded bg-red-950/90 px-4 py-2 text-sm text-white"
        >
          Could not save changes: {storageError}
        </div>
      )}
    </div>
  );
}
