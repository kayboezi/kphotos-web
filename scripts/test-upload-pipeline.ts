import "dotenv/config";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";
import ws from "ws";

neonConfig.webSocketConstructor = ws;
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const BASE_URL = "http://localhost:3000";

async function main() {
  const visit = await prisma.visit.findFirst({
    where: { location: { slug: "zuerich" } },
  });
  if (!visit) throw new Error("Seed visit not found — run `npx prisma db seed` first");

  const testImage = await sharp({
    create: {
      width: 3000,
      height: 2000,
      channels: 3,
      background: { r: 90, g: 140, b: 220 },
    },
  })
    .jpeg()
    .toBuffer();

  console.log("1. Requesting presigned upload URL...");
  const presignRes = await fetch(`${BASE_URL}/api/upload/presign`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: "test-plane.jpg", contentType: "image/jpeg" }),
  });
  if (!presignRes.ok) throw new Error(`presign failed: ${await presignRes.text()}`);
  const { key, uploadUrl } = await presignRes.json();
  console.log("   key:", key);

  console.log("2. Uploading original directly to R2...");
  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: testImage,
  });
  if (!putRes.ok) throw new Error(`R2 PUT failed: ${putRes.status} ${await putRes.text()}`);

  console.log("3. Triggering sharp processing...");
  const processRes = await fetch(`${BASE_URL}/api/upload/process`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      key,
      visitId: visit.id,
      caption: "Pipeline test photo",
    }),
  });
  if (!processRes.ok) throw new Error(`process failed: ${await processRes.text()}`);
  const { photo } = await processRes.json();

  console.log("4. Result:");
  console.log(photo);

  if (photo.status !== "READY") throw new Error("Photo status is not READY");
  console.log("\nPipeline test PASSED.");
}

main()
  .catch((e) => {
    console.error("Pipeline test FAILED:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
