"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useThemes } from "../model/themeStore";

const themeDescriptions: Record<string, string> = {
  Black: "A clean, distraction-free dark background.",
  Dither: "A gently animated monochrome wave.",
  LiquidEther: "Colorful liquid shapes that respond to movement.",
  Aurora: "Soft, shifting colors inspired by the northern lights.",
  Squares: "A subtle animated grid with a soft glow.",
};

const themeLabels: Record<string, string> = {
  LiquidEther: "Liquid Ether",
};

export default function ThemeSelector() {
  const { themesOptions, currentTheme, setCurrentTheme } = useThemes();
  const { pathname } = useLocation();

  if (!themesOptions || themesOptions.length === 0) {
    return (
      <main className="mx-auto flex min-h-full w-full max-w-6xl items-center justify-center px-4 text-zinc-300 sm:px-6 lg:px-8">
        No wallpapers available.
      </main>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={pathname}
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -10, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="mx-auto flex min-h-full w-full max-w-6xl flex-col gap-6 px-4 py-7 text-white sm:px-6 sm:py-9 lg:px-8 xl:max-w-[91rem] xl:gap-8 xl:px-10 xl:py-12"
      >
        <ul className="grid flex-1 auto-rows-max grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
          {themesOptions.map((option) => {
            const isSelected = currentTheme === option.name;
            const label = themeLabels[option.name] ?? option.name;

            return (
              <li key={option.name} className="min-w-0">
                <motion.button
                  type="button"
                  onClick={() => setCurrentTheme(option.name)}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.99 }}
                  className={`group flex h-full w-full flex-col rounded-2xl border p-3 text-left shadow-xl shadow-black/10 backdrop-blur-xl transition-colors focus-visible:outline-2 focus-visible:outline-sky-300 xl:p-4 ${
                    isSelected
                      ? "border-sky-200/80 bg-sky-300/[0.12]"
                      : "border-white/30 bg-zinc-950/45 hover:border-white/60 hover:bg-zinc-950/60"
                  }`}
                >
                  <div className="relative isolate h-44 w-full overflow-hidden rounded-xl border border-white/20 bg-black sm:h-48 md:h-60 xl:h-[285px]">
                    {option.theme}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-40" />
                    {isSelected && (
                      <span className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full border border-sky-100/40 bg-sky-300 text-slate-950 shadow-lg">
                        <Check size={18} strokeWidth={2.5} />
                      </span>
                    )}
                  </div>

                  <div className="flex w-full items-start justify-between gap-3 px-1 pb-1 pt-4 xl:gap-4 xl:pt-5">
                    <div>
                      <h3 className="font-semibold text-white xl:text-lg">{label}</h3>
                      <p className="mt-1 text-sm leading-5 text-zinc-400 xl:text-base xl:leading-6">
                        {themeDescriptions[option.name] ??
                          "A background for your workspace."}
                      </p>
                    </div>
                    <span
                      className={`mt-0.5 size-5 shrink-0 rounded-full border transition-colors xl:size-6 ${
                        isSelected
                          ? "border-sky-200 bg-sky-300 shadow-[inset_0_0_0_4px_rgb(9_9_11)]"
                          : "border-white/40 group-hover:border-white/70"
                      }`}
                    />
                  </div>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </motion.main>
    </AnimatePresence>
  );
}
