export type MarkdownBlock =
  | { type: "h1" | "h2"; text: string }
  | { type: "p"; text: string };

export function parseMarkdownLite(markdown: string): MarkdownBlock[] {
  return markdown
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith("## ")) return { type: "h2" as const, text: block.slice(3) };
      if (block.startsWith("# ")) return { type: "h1" as const, text: block.slice(2) };
      return { type: "p" as const, text: block };
    });
}
