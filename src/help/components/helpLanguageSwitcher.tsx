import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings, HELP_LANGUAGE_NATIVE_NAMES, HELP_LANGUAGES } from "../helpLocales";
import type { HelpLanguage } from "../types";

export type HelpLanguageSwitcherProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  language: HelpLanguage;
  onSelectLanguage: (language: HelpLanguage) => void;
};

// Sprachauswahl analog StatusBar (Globus-Button + Dropdown-Popover)
const HelpLanguageSwitcher = styled(({
  language,
  onSelectLanguage,
  ...other
}: HelpLanguageSwitcherProps) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);

  const ui = React.useMemo(
    () => getHelpUiStrings(language),
    [language],
  );

  React.useEffect(
    () => {
      if (!isOpen || typeof document === "undefined") {
        return undefined;
      }

      const handlePointerDown = (event: PointerEvent) => {
        const target = event.target instanceof Node ? event.target : null;
        if (target && wrapperRef.current?.contains(target)) {
          return;
        }
        setIsOpen(false);
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          setIsOpen(false);
        }
      };

      document.addEventListener("pointerdown", handlePointerDown);
      window.addEventListener("keydown", handleKeyDown, { capture: true });
      return () => {
        document.removeEventListener("pointerdown", handlePointerDown);
        window.removeEventListener("keydown", handleKeyDown, { capture: true });
      };
    },
    [isOpen],
  );

  const activeNativeName = HELP_LANGUAGE_NATIVE_NAMES[language];
  const buttonLabel = `${ui.languageSwitcherLabel}: ${activeNativeName}`;

  return (
    <div ref={wrapperRef} data-component="HelpLanguageSwitcher" {...other}>
      <button
        type="button"
        className={`language-btn${isOpen ? " open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={buttonLabel}
        title={buttonLabel}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <svg viewBox="0 0 24 24" className="globe-icon" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <ellipse cx="12" cy="12" rx="3.8" ry="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <line x1="3.4" y1="9" x2="20.6" y2="9" stroke="currentColor" strokeWidth="1.5" />
          <line x1="3.4" y1="15" x2="20.6" y2="15" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="language-code">{language.toUpperCase()}</span>
      </button>

      {isOpen && (
        <div
          className="language-popover"
          role="menu"
          aria-label={ui.languageSwitcherLabel}
        >
          <div className="popover-header">{ui.languageMenuHeader}</div>
          {HELP_LANGUAGES.map((entry) => {
            const isSelected = language === entry;
            return (
              <button
                key={entry}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                data-language-option={entry}
                className={`language-option ${isSelected ? "active" : ""}`}
                onClick={() => {
                  onSelectLanguage(entry);
                  setIsOpen(false);
                }}
              >
                <span className="option-check" aria-hidden="true">
                  {isSelected ? "✓" : ""}
                </span>
                <span className="option-label">{HELP_LANGUAGE_NATIVE_NAMES[entry]}</span>
                <span className="option-code">{entry.toUpperCase()}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
})({
  position: "relative",
  display: "flex",
  alignItems: "center",

  "& > .language-btn": {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.3rem",
    padding: "0.35rem 0.6rem",
    backgroundColor: "var(--color-bg-elevated)",
    border: "1px solid var(--color-border-subtle)",
    borderRadius: "0.25rem",
    color: "var(--color-text-secondary)",
    fontFamily: "var(--font-family-mono)",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",

    "& > .globe-icon": {
      width: "0.95rem",
      height: "0.95rem",
      flexShrink: 0,
    },

    "&:hover, &:focus-visible": {
      outline: "none",
      backgroundColor: "var(--color-bg-base)",
      color: "var(--color-text-primary)",
      borderColor: "var(--color-border-strong)",
    },

    "&.open": {
      backgroundColor: "var(--color-accent-tint)",
      color: "var(--color-text-primary)",
      borderColor: "var(--color-accent-primary)",
    },
  },

  "& > .language-popover": {
    position: "absolute",
    top: "calc(100% + 0.45rem)",
    right: 0,
    zIndex: 100,
    minWidth: "12.5rem",
    maxWidth: "calc(100vw - 2rem)",
    padding: "0.45rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.2rem",
    backgroundColor: "var(--color-bg-surface)",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "0.45rem",
    boxShadow: "0 0.75rem 2rem hsla(220, 40%, 4%, 0.6)",
    color: "var(--color-text-primary)",
    fontSize: "0.82rem",
    textAlign: "left",

    "& > .popover-header": {
      padding: "0.2rem 0.4rem 0.3rem",
      fontSize: "0.7rem",
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.04em",
      color: "var(--color-text-muted)",
    },

    "& > .language-option": {
      display: "flex",
      alignItems: "center",
      gap: "0.45rem",
      width: "100%",
      padding: "0.35rem 0.45rem",
      backgroundColor: "transparent",
      border: "1px solid transparent",
      borderRadius: "0.3rem",
      color: "var(--color-text-secondary)",
      fontSize: "0.82rem",
      textAlign: "left",
      cursor: "pointer",
      transition: "background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease",

      "&:hover, &:focus-visible": {
        outline: "none",
        backgroundColor: "var(--color-bg-elevated)",
        color: "var(--color-text-primary)",
      },

      "&.active": {
        backgroundColor: "var(--color-accent-tint)",
        borderColor: "var(--color-accent-primary)",
        color: "var(--color-text-primary)",
        fontWeight: 600,
      },

      "& > .option-check": {
        width: "0.9rem",
        flexShrink: 0,
        color: "var(--color-accent-primary)",
        fontWeight: 700,
        textAlign: "center",
      },

      "& > .option-label": {
        flex: 1,
        whiteSpace: "nowrap",
      },

      "& > .option-code": {
        fontFamily: "var(--font-family-mono)",
        fontSize: "0.68rem",
        fontWeight: 600,
        padding: "0.08rem 0.35rem",
        borderRadius: "0.2rem",
        backgroundColor: "var(--color-bg-base)",
        border: "1px solid var(--color-border-subtle)",
        color: "var(--color-text-muted)",
        flexShrink: 0,
      },
    },
  },
});

export default HelpLanguageSwitcher;
