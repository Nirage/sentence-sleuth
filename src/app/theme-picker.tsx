"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "sentence-sleuth-theme";
const themes = [
  { value: "white", label: "White" },
  { value: "dark", label: "Dark gray" },
  { value: "rainbow", label: "Rainbow" },
] as const;
type Theme = (typeof themes)[number]["value"];

function isTheme(value: string | null): value is Theme {
  return themes.some((theme) => theme.value === value);
}

export default function ThemePicker() {
  const [theme, setTheme] = useState<Theme>("white");
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (isTheme(saved)) {
        setTheme(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch (error) {
      console.error("Could not load the saved style:", error);
      setStorageError(true);
    }
  }, []);

  function changeTheme(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
      setStorageError(false);
    } catch (error) {
      console.error("Could not save the selected style:", error);
      setStorageError(true);
    }
  }

  return (
    <div className="flex flex-wrap items-start gap-1 text-[12px] font-bold tracking-normal text-[#536e59] [[data-theme=dark]_&]:text-[#d3dad4]">
      <span className="pt-3">Style</span>
      <div className="relative grid grid-cols-[repeat(3,48px)] before:absolute before:top-1 before:right-[7px] before:left-[7px] before:h-[34px] before:rounded-full before:border before:border-[#dce5d9] before:bg-[#e9eee7] before:content-[''] max-[380px]:grid-cols-[repeat(3,38px)] max-[380px]:before:right-1 max-[380px]:before:left-1 [[data-theme=dark]_&]:before:border-[#69716d] [[data-theme=dark]_&]:before:bg-[#414449] [[data-theme=rainbow]_&]:before:border-[#d6c3e4] [[data-theme=rainbow]_&]:before:bg-[#f1e8f4]" role="radiogroup" aria-label="Style">
        <span className={`pointer-events-none absolute top-1 left-[7px] z-[2] size-[34px] rounded-full border-2 shadow-[0_2px_6px_#344d3233] motion-safe:transition-[transform,background,border-color] motion-safe:duration-300 max-[380px]:left-1 ${theme === "dark" ? "translate-x-[48px] border-[#727a76] bg-[#303236] max-[380px]:translate-x-[38px]" : theme === "rainbow" ? "translate-x-[96px] border-[#b6a4c4] bg-[linear-gradient(135deg,#f8a9b5,#ffe49a,#a4dfc8,#b8b2f3)] max-[380px]:translate-x-[76px]" : "border-[#aebcaf] bg-white"}`} aria-hidden="true" />
        {themes.map(({ value, label }) => (
          <label key={value} className="relative grid cursor-pointer grid-rows-[42px_auto] justify-items-center text-[9px] whitespace-nowrap">
            <input className="peer absolute size-px opacity-0" type="radio" name="theme" value={value} checked={theme === value} onChange={() => changeTheme(value)} />
            <span className={`pointer-events-none z-[1] size-[34px] self-center rounded-full border-2 peer-checked:opacity-0 peer-focus-visible:opacity-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#d2925f] ${value === "white" ? "border-[#aebcaf] bg-white" : value === "dark" ? "border-[#727a76] bg-[#303236]" : "border-[#b6a4c4] bg-[linear-gradient(135deg,#f8a9b5,#ffe49a,#a4dfc8,#b8b2f3)]"}`} aria-hidden="true" />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {storageError && <p className="basis-full text-[11px] text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6]" role="status">Your style may not be saved on this device.</p>}
    </div>
  );
}
