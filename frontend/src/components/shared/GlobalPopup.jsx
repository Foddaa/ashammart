import { useEffect, useRef, useState } from "react";
import { subscribeToPopup } from "@/utils/popupAlerts";

export default function GlobalPopup() {
  const [popup, setPopup] = useState({ open: false, message: "", type: "success" });
  const timeoutRef = useRef(null);

  useEffect(() => {
    const handlePopup = (popupEvent) => {
      clearTimeout(timeoutRef.current);
      setPopup({ open: true, ...popupEvent });
      timeoutRef.current = setTimeout(() => {
        setPopup((current) => ({ ...current, open: false }));
      }, 3500);
    };

    const unsubscribe = subscribeToPopup(handlePopup);
    return () => {
      unsubscribe();
      clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!popup.open) return null;

  return (
    <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] bg-white text-neutral-900 border border-neutral-200 shadow-2xl px-6 py-4 flex items-center justify-between gap-6 max-w-lg w-[calc(100%-2rem)] animate-fade-in dark:bg-[#1a1d25] dark:text-[#f3f4f6] dark:border-[#3d4350]" role="alert">
      <div className="flex items-center gap-3 min-w-0">
        {popup.type === "success" ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        )}
        <span className="text-sm tracking-wide font-light break-words">{popup.message}</span>
      </div>
      <button
        onClick={() => setPopup((current) => ({ ...current, open: false }))}
        className="text-neutral-500 hover:text-neutral-900 transition-colors shrink-0 dark:text-[#9aa0ac] dark:hover:text-white"
        aria-label="Dismiss alert"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
}
