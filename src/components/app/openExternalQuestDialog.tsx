import React from "react";
import ReactDOM from "react-dom";

import styled from "@emotion/styled";
import { useTranslation } from "react-i18next";

import { HELP_WINDOW_NAME, openHelp } from "../../utils/openHelp";
import { readZipTextEntries } from "../../utils/zipReader";

import DialogHelpButton from "./dialogHelpButton";
import {
  buildExternalQuestHelpUrl,
  parseExternalQuestFiles,
  storeExternalQuestPackage,
  type ExternalQuestPackage,
} from "../../help/quests/externalQuestPackage";
import { resolveQuestLocalizedText } from "../../help/quests/questLoader";

export type OpenExternalQuestDialogProps = React.ComponentPropsWithoutRef<"div"> & {
  isOpen: boolean;
  onClose: () => void;
};

type FileWithRelativePath = File & {
  readonly webkitRelativePath?: string;
};

function isSupportedTextFileName(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.endsWith(".md") ||
    lower.endsWith(".json") ||
    lower.endsWith(".lcweb") ||
    lower.endsWith(".circuit")
  );
}

function isZipFileName(name: string): boolean {
  const lower = name.toLowerCase();
  return lower.endsWith(".zip") || lower.endsWith(".lcquest");
}

function deriveFallbackTitle(fileList: readonly FileWithRelativePath[]): string {
  const first = fileList[0];
  if (!first) {
    return "External Quests";
  }
  const rel = first.webkitRelativePath;
  if (rel && rel.includes("/")) {
    return rel.split("/")[0] || "External Quests";
  }
  return first.name.replace(/\.(?:lcquest\.)?zip$/i, "").replace(/\.[^.]+$/, "") || "External Quests";
}

// Modaler Dialog zum lokalen Laden externer Quests (Ordner, Einzelfiles oder ZIP-Archiv)
const OpenExternalQuestDialog = styled(({
  isOpen,
  onClose,
  ...other
}: OpenExternalQuestDialogProps) => {
  const { t, i18n } = useTranslation();
  const [isDragging, setIsDragging] = React.useState(false);
  const [isParsing, setIsParsing] = React.useState(false);
  const [isOpening, setIsOpening] = React.useState(false);
  const [sourceLabel, setSourceLabel] = React.useState<string>("");
  const [parsedPkg, setParsedPkg] = React.useState<ExternalQuestPackage | null>(null);
  const [errors, setErrors] = React.useState<string[]>([]);

  const zipInputRef = React.useRef<HTMLInputElement | null>(null);
  const folderInputRef = React.useRef<HTMLInputElement | null>(null);
  const filesInputRef = React.useRef<HTMLInputElement | null>(null);

  const currentLang = i18n.language?.toLowerCase().startsWith("de") ? "de" : "en";

  React.useEffect(
    () => {
      if (!isOpen) {
        setIsDragging(false);
        setIsParsing(false);
        setIsOpening(false);
        setSourceLabel("");
        setParsedPkg(null);
        setErrors([]);
        return undefined;
      }

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      };

      window.addEventListener("keydown", handleKeyDown, { capture: true });
      return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
    },
    [isOpen, onClose],
  );

  const processSelectedFiles = React.useCallback(
    async (fileList: FileList | readonly File[] | null) => {
      if (!fileList || fileList.length === 0) {
        return;
      }

      const files = Array.from(fileList) as FileWithRelativePath[];
      setIsParsing(true);
      setErrors([]);
      setParsedPkg(null);

      try {
        const fallbackTitle = deriveFallbackTitle(files);
        setSourceLabel(files.length === 1 ? files[0].name : `${fallbackTitle} (${files.length})`);

        let textMap: Map<string, string>;
        if (files.length === 1 && isZipFileName(files[0].name)) {
          const buffer = await files[0].arrayBuffer();
          textMap = await readZipTextEntries(buffer);
        } else {
          textMap = new Map<string, string>();
          for (const file of files) {
            const relPath = file.webkitRelativePath && file.webkitRelativePath.trim()
              ? file.webkitRelativePath
              : file.name;
            if (!isSupportedTextFileName(file.name)) {
              continue;
            }
            const text = await file.text();
            textMap.set(relPath, text);
          }
        }

        const result = parseExternalQuestFiles(textMap, fallbackTitle);
        if (!result.ok) {
          setErrors(result.errors);
          return;
        }
        setParsedPkg(result.pkg);
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        setErrors([msg]);
      } finally {
        setIsParsing(false);
      }
    },
    [],
  );

  const handleOpenPackage = React.useCallback(
    async () => {
      if (!parsedPkg || isOpening) {
        return;
      }
      setIsOpening(true);
      try {
        const token = await storeExternalQuestPackage(parsedPkg);
        if (!token) {
          setErrors([t("externalQuestDialog.storeError")]);
          return;
        }
        const url = buildExternalQuestHelpUrl(token, currentLang);
        window.open(url, HELP_WINDOW_NAME);
        onClose();
      } finally {
        setIsOpening(false);
      }
    },
    [
      currentLang,
      isOpening,
      onClose,
      parsedPkg,
      t,
    ],
  );

  const handleDrop = React.useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragging(false);
      void processSelectedFiles(event.dataTransfer?.files ?? null);
    },
    [processSelectedFiles],
  );

  if (!isOpen) {
    return null;
  }

  const folderInputProps = {
    webkitdirectory: "",
    directory: "",
  } as React.InputHTMLAttributes<HTMLInputElement>;

  const modalContent = (
    <div
      {...other}
      data-component="OpenExternalQuestDialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="open-external-quest-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="open-external-quest-title" className="modal-title">
            {t("externalQuestDialog.title")}
          </h2>
          <DialogHelpButton topicPath="quests/authoring" />
          <button
            type="button"
            className="close-btn"
            aria-label={t("common.closeDialog")}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="modal-body">
          <p className="intro-text">{t("externalQuestDialog.description")}</p>

          <div
            className={isDragging ? "drop-zone dragging" : "drop-zone"}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <div className="drop-zone-title">{t("externalQuestDialog.dropHint")}</div>
            <div className="picker-actions">
              <button
                type="button"
                className="picker-btn"
                onClick={() => zipInputRef.current?.click()}
              >
                {t("externalQuestDialog.pickZip")}
              </button>
              <button
                type="button"
                className="picker-btn"
                onClick={() => folderInputRef.current?.click()}
              >
                {t("externalQuestDialog.pickFolder")}
              </button>
              <button
                type="button"
                className="picker-btn"
                onClick={() => filesInputRef.current?.click()}
              >
                {t("externalQuestDialog.pickFiles")}
              </button>
            </div>

            <input
              ref={zipInputRef}
              type="file"
              accept=".zip,.lcquest.zip,.lcquest"
              style={{ display: "none" }}
              onChange={(event) => {
                void processSelectedFiles(event.target.files);
                event.target.value = "";
              }}
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              {...folderInputProps}
              style={{ display: "none" }}
              onChange={(event) => {
                void processSelectedFiles(event.target.files);
                event.target.value = "";
              }}
            />
            <input
              ref={filesInputRef}
              type="file"
              multiple
              accept=".md,.json,.lcweb,.circuit"
              style={{ display: "none" }}
              onChange={(event) => {
                void processSelectedFiles(event.target.files);
                event.target.value = "";
              }}
            />
          </div>

          {sourceLabel && (
            <div className="source-meta">
              <span>{t("externalQuestDialog.selectedSource")}: </span>
              <code>{sourceLabel}</code>
            </div>
          )}

          {isParsing && (
            <div className="status-box">{t("externalQuestDialog.parsing")}</div>
          )}

          {errors.length > 0 && (
            <div className="status-box error" role="alert">
              <div className="status-title">{t("externalQuestDialog.validationErrorTitle")}</div>
              <ul className="error-list">
                {errors.map((err, idx) => (
                  <li key={`${idx}-${err}`}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {parsedPkg && (
            <div className="preview-box">
              <div className="preview-header">
                <strong>{resolveQuestLocalizedText(parsedPkg.title, currentLang)}</strong>
                <span className="preview-hash" title={parsedPkg.packageHash}>
                  {`${t("externalQuestDialog.packageHash")}: ${parsedPkg.packageHash.slice(0, 8)}`}
                </span>
              </div>
              <ul className="quest-list">
                {parsedPkg.quests.map((entry) => (
                  <li key={entry.id} className="quest-item">
                    <span className="quest-item-title">
                      {resolveQuestLocalizedText(entry.quest.title, currentLang)}
                    </span>
                    <span className="quest-item-meta">
                      {`${entry.quest.difficulty} · ${entry.questHash.slice(0, 8)}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => openHelp("quests/authoring", undefined, currentLang)}
          >
            {t("externalQuestDialog.openGuide")}
          </button>
          <div className="footer-right">
            <button type="button" className="secondary-btn" onClick={onClose}>
              {t("common.cancel")}
            </button>
            <button
              type="button"
              className="primary-btn"
              disabled={!parsedPkg || isParsing || isOpening}
              onClick={() => {
                void handleOpenPackage();
              }}
            >
              {parsedPkg && parsedPkg.quests.length > 1
                ? t("externalQuestDialog.openPack")
                : t("externalQuestDialog.openQuest")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return ReactDOM.createPortal(modalContent, document.body);
  }
  return modalContent;
})({
  position: "fixed",
  inset: 0,
  zIndex: 3500,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "1rem",
  backgroundColor: "rgba(0, 0, 0, 0.65)",

  "& > .modal-card": {
    width: "min(36rem, 100%)",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    borderRadius: "0.5rem",
    backgroundColor: "var(--color-bg-surface)",
    border: "1px solid var(--color-border-strong)",
    color: "var(--color-text-primary)",
    boxShadow: "0 18px 42px rgba(0, 0, 0, 0.45)",
    overflow: "hidden",
  },

  "& .modal-header": {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.85rem 1.1rem",
    borderBottom: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-panel)",

    "& > .modal-title": {
      margin: 0,
      marginRight: "auto",
      fontSize: "1rem",
      fontWeight: 600,
    },

    "& > .close-btn": {
      border: "none",
      backgroundColor: "transparent",
      color: "var(--color-text-secondary)",
      fontSize: "1.25rem",
      lineHeight: 1,
      cursor: "pointer",
      padding: "0.15rem 0.35rem",
    },
  },

  "& .modal-body": {
    padding: "1rem 1.1rem",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "0.85rem",
    fontSize: "0.86rem",

    "& > .intro-text": {
      margin: 0,
      color: "var(--color-text-secondary)",
      lineHeight: 1.5,
    },

    "& > .drop-zone": {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "0.75rem",
      padding: "1.1rem",
      borderRadius: "0.5rem",
      border: "2px dashed var(--color-border-strong)",
      backgroundColor: "var(--color-bg-panel)",
      textAlign: "center",
      transition: "border-color 0.15s ease, background-color 0.15s ease",

      "&.dragging": {
        borderColor: "var(--color-accent-primary)",
        backgroundColor: "var(--color-accent-primary-bg)",
      },

      "& > .drop-zone-title": {
        color: "var(--color-text-secondary)",
        fontSize: "0.84rem",
      },

      "& > .picker-actions": {
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0.5rem",
      },

      "& .picker-btn": {
        padding: "0.42rem 0.78rem",
        borderRadius: "0.35rem",
        border: "1px solid var(--color-border-strong)",
        backgroundColor: "var(--color-bg-elevated)",
        color: "var(--color-text-primary)",
        fontSize: "0.8rem",
        fontWeight: 600,
        cursor: "pointer",

        "&:hover": {
          borderColor: "var(--color-accent-primary)",
        },
      },
    },

    "& > .source-meta": {
      fontSize: "0.8rem",
      color: "var(--color-text-secondary)",
    },

    "& > .status-box": {
      padding: "0.75rem 0.9rem",
      borderRadius: "0.4rem",
      border: "1px solid var(--color-border-subtle)",
      backgroundColor: "var(--color-bg-panel)",

      "&.error": {
        borderColor: "var(--color-status-stopped)",
        backgroundColor: "var(--color-error-bg)",
        color: "var(--color-error-text-soft)",
      },

      "& > .status-title": {
        fontWeight: 600,
        marginBottom: "0.35rem",
      },

      "& > .error-list": {
        margin: 0,
        paddingLeft: "1.2rem",
        lineHeight: 1.5,
      },
    },

    "& > .preview-box": {
      padding: "0.8rem 0.9rem",
      borderRadius: "0.45rem",
      border: "1px solid var(--color-status-running)",
      backgroundColor: "var(--color-bg-panel)",
      display: "flex",
      flexDirection: "column",
      gap: "0.55rem",

      "& > .preview-header": {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.5rem",
      },

      "& .preview-hash": {
        fontFamily: "var(--font-family-mono)",
        fontSize: "0.74rem",
        color: "var(--color-text-muted)",
      },

      "& > .quest-list": {
        margin: 0,
        padding: 0,
        listStyle: "none",
        display: "flex",
        flexDirection: "column",
        gap: "0.35rem",
      },

      "& .quest-item": {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.5rem",
        padding: "0.35rem 0.55rem",
        borderRadius: "0.3rem",
        backgroundColor: "var(--color-bg-surface)",
        border: "1px solid var(--color-border-subtle)",
      },

      "& .quest-item-title": {
        fontWeight: 500,
      },

      "& .quest-item-meta": {
        fontFamily: "var(--font-family-mono)",
        fontSize: "0.73rem",
        color: "var(--color-text-muted)",
      },
    },
  },

  "& .modal-footer": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.6rem",
    padding: "0.8rem 1.1rem",
    borderTop: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-panel)",

    "& > .footer-right": {
      display: "flex",
      alignItems: "center",
      gap: "0.5rem",
      marginLeft: "auto",
    },

    "& .secondary-btn": {
      padding: "0.42rem 0.8rem",
      borderRadius: "0.35rem",
      border: "1px solid var(--color-border-strong)",
      backgroundColor: "var(--color-bg-elevated)",
      color: "var(--color-text-primary)",
      fontSize: "0.82rem",
      fontWeight: 500,
      cursor: "pointer",
    },

    "& .primary-btn": {
      padding: "0.42rem 0.9rem",
      borderRadius: "0.35rem",
      border: "1px solid var(--color-accent-primary)",
      backgroundColor: "var(--color-accent-primary)",
      color: "var(--color-text-on-accent)",
      fontSize: "0.82rem",
      fontWeight: 600,
      cursor: "pointer",

      "&:disabled": {
        opacity: 0.45,
        cursor: "not-allowed",
      },
    },
  },
});

export default OpenExternalQuestDialog;
