import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const storageBucket = process.env.EFOOD_STORAGE_BUCKET!;
const storage = new S3Client({ forcePathStyle: true, region: process.env.AWS_REGION, endpoint: process.env.AWS_ENDPOINT_URL_S3 });
export async function privateFileUrl(key: string) {
  return getSignedUrl(storage, new GetObjectCommand({ Bucket: storageBucket, Key: key }), { expiresIn: 600 });
}