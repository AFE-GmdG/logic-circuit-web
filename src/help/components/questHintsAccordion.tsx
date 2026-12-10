import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import { resolveQuestLocalizedText } from "../quests/questLoader";
import type { QuestLocalizedText } from "../quests/questTypes";
import type { HelpLanguage } from "../types";

export type QuestHintsAccordionProps = Omit<React.ComponentPropsWithoutRef<"section">, "children"> & {
  hints: readonly QuestLocalizedText[];
  helpLanguage: HelpLanguage;
};

const QuestHintsAccordion = styled(({
  hints,
  helpLanguage,
  ...other
}: QuestHintsAccordionProps) => {
  const strings = getHelpUiStrings(helpLanguage);
  const [openIndices, setOpenIndices] = React.useState<number[]>([]);

  const toggleHint = React.useCallback(
    (index: number) => {
      setOpenIndices((prev) => (
        prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
      ));
    },
    [],
  );

  if (hints.length === 0) {
    return null;
  }

  return (
    <section
      data-component="QuestHintsAccordion"
      aria-label={strings.questHintsTitle}
      {...other}
    >
      <div className="quest-hints-heading">{strings.questHintsTitle}</div>
      <div className="quest-hints-list">
        {hints.map((hint, index) => {
          const isOpen = openIndices.includes(index);
          const resolvedHint = resolveQuestLocalizedText(hint, helpLanguage);
          return (
            <div key={`${index}-${resolvedHint.slice(0, 16)}`} className="quest-hint-item" data-open={isOpen ? "true" : "false"}>
              <button
                type="button"
                className="quest-hint-toggle"
                aria-expanded={isOpen}
                onClick={() => toggleHint(index)}
              >
                <span>{`${strings.questHintLabel} ${index + 1}`}</span>
                <span className="quest-hint-chevron" aria-hidden="true">
                  {isOpen ? "▾" : "▸"}
                </span>
              </button>
              {isOpen && (
                <div className="quest-hint-body">
                  {resolvedHint}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
})({
  display: "flex",
  flexDirection: "column",
  gap: "0.4rem",
  paddingTop: "0.65rem",
  borderTop: "1px solid var(--color-border-subtle)",

  "& > .quest-hints-heading": {
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "var(--color-text-secondary)",
  },

  "& > .quest-hints-list": {
    display: "flex",
    flexDirection: "column",
    gap: "0.35rem",

    "& > .quest-hint-item": {
      border: "1px solid var(--color-border-subtle)",
      borderRadius: "0.35rem",
      backgroundColor: "var(--color-bg-surface)",
      overflow: "hidden",

      "& > .quest-hint-toggle": {
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0.42rem 0.65rem",
        border: "none",
        backgroundColor: "transparent",
        color: "var(--color-text-primary)",
        fontSize: "0.8rem",
        fontWeight: 500,
        cursor: "pointer",
        textAlign: "left",

        "&:hover": {
          backgroundColor: "var(--color-bg-hover)",
        },
      },

      "& > .quest-hint-body": {
        padding: "0.45rem 0.65rem 0.55rem",
        borderTop: "1px solid var(--color-border-subtle)",
        fontSize: "0.82rem",
        lineHeight: 1.5,
        color: "var(--color-text-secondary)",
      },
    },
  },
});

export default QuestHintsAccordion;
