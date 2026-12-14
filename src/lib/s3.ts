import { S3Client, PutObjectCommand, HeadBucketCommand, CreateBucketCommand } from "@aws-sdk/client-s3";
import crypto from "crypto";

const endpoint = process.env.S3_ENDPOINT || "http://minio:9000";
const region = process.env.S3_REGION || "us-east-1";
const bucket = process.env.S3_BUCKET || "horizon-hub";
const forcePathStyle = process.env.S3_FORCE_PATH_STYLE !== "false";

export const s3Client = new S3Client({
  endpoint,
  region,
  forcePathStyle,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || "horizon_minio_admin",
    secretAccessKey: process.env.S3_SECRET_KEY || "change_me_minio_secret_key",
  },
});

export async function ensureBucketExists(): Promise<void> {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch {
    await s3Client.send(new CreateBucketCommand({ Bucket: bucket }));
  }
}

export function computeHashes(buffer: Buffer): { sha1: string; sha512: string; size: number } {
  const sha1 = crypto.createHash("sha1").update(buffer).digest("hex");
  const sha512 = crypto.createHash("sha512").update(buffer).digest("hex");
  return { sha1, sha512, size: buffer.length };
}

export async function uploadBufferToS3(
  buffer: Buffer,
  key: string,
  contentType: string
): Promise<{ url: string; sha1: string; sha512: string; size: number }> {
  await ensureBucketExists();

  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType || "application/octet-stream",
    })
  );

  const hashes = computeHashes(buffer);
  const publicBase = (process.env.S3_PUBLIC_URL || `${endpoint}/${bucket}`).replace(/\/$/, "");
  const url = `${publicBase}/${key}`;

  return { url, ...hashes };
}
