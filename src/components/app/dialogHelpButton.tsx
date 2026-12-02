import React from "react";

import styled from "@emotion/styled";
import { useTranslation } from "react-i18next";

import { openHelp } from "../../utils/openHelp";

export type DialogHelpButtonProps = Omit<React.ComponentPropsWithoutRef<"button">, "children"> & {
  topicPath: string;
  anchor?: string;
  label?: string;
};

// Kompakter ?-Hilfe-Button für Dialog-Header neben dem Schließen-Button
const DialogHelpButton = styled(({
  topicPath,
  anchor,
  label,
  onClick,
  type = "button",
  ...other
}: DialogHelpButtonProps) => {
  const { t } = useTranslation();
  const resolvedLabel = label ?? t("common.openHelp");

  return (
    <button
      data-component="DialogHelpButton"
      type={type}
      aria-label={resolvedLabel}
      title={resolvedLabel}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          openHelp(topicPath, anchor);
        }
      }}
      {...other}
    >
      ?
    </button>
  );
})({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "1.75rem",
  height: "1.75rem",
  marginLeft: "auto",
  marginRight: "0.35rem",
  padding: 0,
  borderRadius: "0.375rem",
  border: "1px solid var(--color-border-subtle)",
  backgroundColor: "transparent",
  color: "var(--color-text-secondary)",
  fontSize: "0.85rem",
  fontWeight: 700,
  lineHeight: 1,
  cursor: "pointer",
  flexShrink: 0,
  transition: "background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease",

  "&:hover": {
    backgroundColor: "var(--color-surface-hover)",
    borderColor: "var(--color-accent-primary)",
    color: "var(--color-accent-primary)",
  },
});

export default DialogHelpButton;
