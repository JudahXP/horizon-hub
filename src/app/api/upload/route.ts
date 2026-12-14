import { NextResponse } from "next/server";
import crypto from "crypto";
import { authenticateRequest } from "@/lib/auth";
import { uploadBufferToS3 } from "@/lib/s3";

export async function POST(req: Request) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "artifacts").replace(/[^a-z0-9/_-]/gi, "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file field" }, { status: 400 });
    }

    const maxBytes = 100 * 1024 * 1024; // 100 MB
    if (file.size > maxBytes) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 413 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `${folder}/${actor.id}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeName}`;

    const result = await uploadBufferToS3(buffer, key, file.type || "application/octet-stream");

    return NextResponse.json({
      filename: safeName,
      url: result.url,
      size: result.size,
      sha1: result.sha1,
      sha512: result.sha512,
    });
  } catch (err) {
    console.error("S3 upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
