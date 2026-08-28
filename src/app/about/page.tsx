import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { parseMarkdownLite } from "@/lib/markdown-lite";

export const metadata: Metadata = {
  title: "About",
};

export default async function AboutPage() {
  const about = await prisma.aboutContent.findUnique({ where: { id: 1 } });
  const blocks = parseMarkdownLite(about?.bioMarkdown ?? "");

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-10">
      {blocks.map((block, i) => {
        if (block.type === "h1") {
          return (
            <h1 key={i} className="text-3xl font-semibold">
              {block.text}
            </h1>
          );
        }
        if (block.type === "h2") {
          return (
            <h2 key={i} className="text-xl font-semibold">
              {block.text}
            </h2>
          );
        }
        return (
          <p key={i} className="whitespace-pre-wrap text-gray-700">
            {block.text}
          </p>
        );
      })}
    </main>
  );
}
