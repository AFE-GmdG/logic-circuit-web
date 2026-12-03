import React from "react";

import styled from "@emotion/styled";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import CodeBlock from "./codeBlock";
import { getHelpUiStrings } from "../helpLocales";
import { buildHelpHash, resolveRelativeHelpLink } from "../helpRouter";
import { parseInlineCircuitSymbol } from "../plugins/circuitSymbolParser";
import { InlineCircuitSymbol } from "../plugins/circuitSymbolPlugin";
import { getMarkdownPlugin, parsePluginParams } from "../plugins/pluginRegistry";
import type { HelpLanguage } from "../types";

export type MarkdownRendererProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  markdown: string;
  helpLanguage: HelpLanguage;
  currentDocPath: string;
  anchor?: string;
};

export function resolveHelpImageSrc(rawSrc: string | undefined): string {
  const trimmed = rawSrc?.trim() ?? "";
  if (!trimmed) {
    return "";
  }
  if (/^(?:https?:|data:|blob:|\/|\.\.?\/)/i.test(trimmed)) {
    return trimmed;
  }

  const normalized = trimmed.replace(/\\/g, "/").replace(/^help\//i, "");
  const sanitized = normalized
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .join("/");

  return sanitized ? `./help/${sanitized}` : "";
}

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
const CUSTOM_HEADING_ID_REGEX = /\s*\{#([a-zA-Z0-9_-]+)\}\s*$/;

type HastText = {
  type: "text";
  value: string;
};

type HastElement = {
  type: "element";
  tagName: string;
  properties?: Record<string, unknown>;
  children: HastNode[];
};

type HastParent = {
  type: string;
  children?: HastNode[];
};

type HastNode = HastText | HastElement | HastParent;

function isHastElement(node: HastNode): node is HastElement {
  return node.type === "element" && typeof (node as HastElement).tagName === "string" && Array.isArray((node as HastElement).children);
}

function visitHastNodes(node: HastNode): void {
  if (isHastElement(node) && HEADING_TAGS.has(node.tagName) && node.children.length > 0) {
    const lastChild = node.children[node.children.length - 1];
    if (lastChild.type === "text" && typeof (lastChild as HastText).value === "string") {
      const textChild = lastChild as HastText;
      const match = textChild.value.match(CUSTOM_HEADING_ID_REGEX);
      if (match && match.index !== undefined) {
        node.properties = { ...node.properties, id: match[1] };
        textChild.value = textChild.value.slice(0, match.index).trimEnd();
        if (textChild.value.length === 0) {
          node.children.pop();
        }
      }
    }
  }

  if ("children" in node && Array.isArray(node.children)) {
    for (const child of node.children) {
      visitHastNodes(child);
    }
  }
}

function rehypeCustomHeadingIds() {
  return (tree: HastNode) => {
    visitHastNodes(tree);
  };
}

function extractTextFromChildren(children: React.ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map((child) => extractTextFromChildren(child)).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(children)) {
    return extractTextFromChildren(children.props.children);
  }
  return "";
}

function extractFencedBlock(children: React.ReactNode): { language: string; code: string } | null {
  const childArray = React.Children.toArray(children);
  if (childArray.length !== 1) {
    return null;
  }

  const singleChild = childArray[0];
  if (!React.isValidElement<{ className?: string; children?: React.ReactNode }>(singleChild)) {
    return null;
  }

  const className = typeof singleChild.props.className === "string" ? singleChild.props.className : "";
  const match = className.match(/language-([a-zA-Z0-9_-]+)/);
  const language = match ? match[1] : "";
  const rawCode = extractTextFromChildren(singleChild.props.children).replace(/\n$/, "");

  return {
    language,
    code: rawCode,
  };
}

const MarkdownRenderer = styled(({
  markdown,
  helpLanguage,
  currentDocPath,
  anchor,
  ...other
}: MarkdownRendererProps) => {
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const ui = React.useMemo(
    () => getHelpUiStrings(helpLanguage),
    [helpLanguage],
  );

  // Bei vorhandenem Abschnitts-Anker nach dem Rendern zur Zielüberschrift scrollen
  React.useEffect(
    () => {
      if (!anchor || typeof document === "undefined") {
        return;
      }

      const container = rootRef.current;
      if (!container) {
        return;
      }

      const target = document.getElementById(anchor);
      if (target && container.contains(target) && typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [anchor, markdown],
  );

  const components = React.useMemo<Components>(
    () => {
      const renderHeading = (Tag: HeadingTag) => {
        const HeadingComponent = ({
          id,
          children,
        }: React.ComponentPropsWithoutRef<HeadingTag>) => {
          const anchorHref = id
            ? buildHelpHash({ language: helpLanguage, path: currentDocPath, anchor: id })
            : undefined;

          return (
            <Tag id={id} className="md-heading">
              {children}
              {anchorHref && (
                <a
                  className="md-heading-anchor"
                  href={anchorHref}
                  aria-label={ui.copyHeadingLink}
                  title={ui.copyHeadingLink}
                >
                  #
                </a>
              )}
            </Tag>
          );
        };
        return HeadingComponent;
      };

      return {
        h1: renderHeading("h1"),
        h2: renderHeading("h2"),
        h3: renderHeading("h3"),
        h4: renderHeading("h4"),
        h5: renderHeading("h5"),
        h6: renderHeading("h6"),
        pre: ({ children }) => {
          const fenced = extractFencedBlock(children);
          if (!fenced) {
            return <pre>{children}</pre>;
          }

          const PluginComponent = fenced.language ? getMarkdownPlugin(fenced.language) : null;
          if (PluginComponent) {
            const params = parsePluginParams(fenced.code);
            return (
              <PluginComponent
                language={fenced.language}
                rawContent={fenced.code}
                params={params}
                helpLanguage={helpLanguage}
                currentDocPath={currentDocPath}
              />
            );
          }

          return (
            <CodeBlock
              code={fenced.code}
              language={fenced.language}
              copyLabel={ui.copyCode}
              copiedLabel={ui.copiedCode}
            />
          );
        },
        code: ({ className, children }) => {
          const isFenced = typeof className === "string" && className.includes("language-");
          if (!isFenced) {
            const rawText = extractTextFromChildren(children);
            const inlineSymbolParams = parseInlineCircuitSymbol(rawText);
            if (inlineSymbolParams) {
              return (
                <InlineCircuitSymbol
                  params={inlineSymbolParams}
                  helpLanguage={helpLanguage}
                />
              );
            }
          }
          return <code className={className}>{children}</code>;
        },
        a: ({ href, children }) => {
          const resolved = resolveRelativeHelpLink(href ?? "", currentDocPath, helpLanguage);
          if (resolved.external) {
            return (
              <a href={resolved.href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            );
          }
          return <a href={resolved.href}>{children}</a>;
        },
        img: ({ src, alt }) => (
          <img
            className="md-image"
            src={resolveHelpImageSrc(src)}
            alt={alt ?? ""}
            loading="lazy"
          />
        ),
        table: ({ children }) => (
          <div className="md-table-wrapper">
            <table>{children}</table>
          </div>
        ),
      };
    },
    [
      helpLanguage,
      currentDocPath,
      ui.copyCode,
      ui.copiedCode,
      ui.copyHeadingLink,
    ],
  );

  return (
    <div ref={rootRef} data-component="MarkdownRenderer" {...other}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeCustomHeadingIds, rehypeSlug]}
        components={components}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
})({
  color: "var(--color-text-primary)",
  lineHeight: 1.7,

  // Fließtext-Elemente auf angenehmes Lesemaß begrenzen; Medien, Tabellen & Plugins nutzen volle 100 %
  "& > p, & > ul, & > ol, & > blockquote": {
    maxWidth: "74ch",
  },

  "& > .md-heading": {
    position: "relative",
    maxWidth: "74ch",
    marginTop: "2rem",
    marginBottom: "0.75rem",
    lineHeight: 1.3,
    fontWeight: 600,
    color: "var(--color-text-primary)",
    scrollMarginTop: "4.5rem",
  },

  "& > h1.md-heading": {
    marginTop: 0,
    paddingBottom: "0.6rem",
    borderBottom: "1px solid var(--color-border-subtle)",
    fontSize: "2em",
  },

  "& > h2.md-heading": {
    paddingBottom: "0.35rem",
    borderBottom: "1px solid var(--color-border-subtle)",
    fontSize: "1.5em",
  },

  "& > h3.md-heading": {
    fontSize: "1.25em",
  },

  "& > h4.md-heading": {
    fontSize: "1.05em",
  },

  "& .md-heading-anchor": {
    marginLeft: "0.45rem",
    color: "var(--color-text-muted)",
    textDecoration: "none",
    opacity: 0,
    transition: "opacity 0.15s ease, color 0.15s ease",
  },

  "& .md-heading:hover > .md-heading-anchor, & .md-heading-anchor:focus": {
    opacity: 1,
    color: "var(--color-accent-primary)",
  },

  "& p": {
    margin: "0 0 1rem",
    color: "var(--color-text-secondary)",
  },

  "& strong": {
    color: "var(--color-text-primary)",
    fontWeight: 600,
  },

  "& a": {
    color: "var(--color-accent-primary)",
    textDecoration: "none",
  },

  "& a:hover": {
    color: "var(--color-accent-primary-hover)",
    textDecoration: "underline",
  },

  "& ul, & ol": {
    margin: "0 0 1rem",
    paddingLeft: "1.5rem",
    color: "var(--color-text-secondary)",
  },

  "& li": {
    marginBottom: "0.35rem",
  },

  "& blockquote": {
    margin: "1.25rem 0",
    padding: "0.75rem 1rem",
    borderLeft: "0.25rem solid var(--color-accent-primary)",
    backgroundColor: "var(--color-bg-surface)",
    borderRadius: "0 0.375rem 0.375rem 0",
    color: "var(--color-text-secondary)",
  },

  "& blockquote > p:last-child": {
    marginBottom: 0,
  },

  "& code": {
    padding: "0.15rem 0.4rem",
    borderRadius: "0.25rem",
    backgroundColor: "var(--color-bg-elevated)",
    border: "1px solid var(--color-border-subtle)",
    fontFamily: "var(--font-family-mono)",
    fontSize: "0.875em",
    color: "var(--color-text-primary)",
  },

  "& hr": {
    margin: "2rem 0",
    border: "none",
    borderTop: "1px solid var(--color-border-subtle)",
  },

  "& .md-table-wrapper": {
    width: "100%",
    margin: "1.25rem 0",
    overflowX: "auto",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
  },

  "& table": {
    width: "100%",
    borderCollapse: "collapse",
    backgroundColor: "var(--color-bg-surface)",
    fontSize: "0.925em",
  },

  "& th, & td": {
    padding: "0.65rem 0.9rem",
    borderBottom: "1px solid var(--color-border-subtle)",
    textAlign: "left",
    verticalAlign: "top",
  },

  "& th": {
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-primary)",
    fontWeight: 600,
  },

  "& td": {
    color: "var(--color-text-secondary)",
  },

  "& tr:last-child td": {
    borderBottom: "none",
  },

  "& .md-image": {
    display: "block",
    maxWidth: "100%",
    height: "auto",
    margin: "1rem 0",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
  },
});

export default MarkdownRenderer;
