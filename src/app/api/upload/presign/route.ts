import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getPresignedUploadUrl } from "@/lib/r2";

const ALLOWED_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function sanitizeFilename(filename: string) {
  return filename.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function POST(request: Request) {
  const body = await request.json();
  const { filename, contentType } = body as {
    filename?: string;
    contentType?: string;
  };

  if (!filename || !contentType) {
    return NextResponse.json(
      { error: "filename and contentType are required" },
      { status: 400 },
    );
  }

  if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
    return NextResponse.json(
      { error: `unsupported contentType: ${contentType}` },
      { status: 400 },
    );
  }

  const key = `originals/${randomUUID()}-${sanitizeFilename(filename)}`;
  const uploadUrl = await getPresignedUploadUrl(key, contentType);

  return NextResponse.json({ key, uploadUrl });
}
