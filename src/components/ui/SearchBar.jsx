import React from "react";

/**
 * Reusable SearchBar input with search icon, clear button, and keyboard shortcut indicator.
 */
export default function SearchBar({
  value = "",
  onChange,
  onClear,
  placeholder = "Search equipment, ID, site...",
  shortcut = "⌘K",
  className = "",
  autoFocus = false
}) {
  return (
    <div className={`relative flex items-center w-full ${className}`}>
      <svg
        className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full h-10 rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-10 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition-all duration-150 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
      />

      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange?.("");
            onClear?.();
          }}
          className="absolute right-3 text-slate-400 hover:text-slate-600 transition-colors p-1"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      ) : (
        shortcut && (
          <span className="absolute right-3 pointer-events-none hidden sm:inline-block rounded-md bg-slate-100 border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 font-semibold">
            {shortcut}
          </span>
        )
      )}
    </div>
  );
}
