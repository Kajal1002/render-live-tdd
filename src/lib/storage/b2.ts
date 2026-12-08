import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  isGcsConfigured,
  createGcsPresignedUploadUrl,
  downloadFileFromGcs,
  getGcsBucketName,
  uploadFileToGcs,
  uploadBufferToGcs,
} from './gcs';

export {
  isGcsConfigured,
  createGcsPresignedUploadUrl,
  downloadFileFromGcs,
  getGcsBucketName,
  uploadFileToGcs,
  uploadBufferToGcs,
};

let s3Client: S3Client | null = null;

export function getStorageProviderName(): 'Google Cloud Storage' | 'Cloudflare R2' | 'Backblaze B2' | 'S3 Storage' | 'Local Disk' {
  if (
    isGcsConfigured() ||
    process.env.STORAGE_PROVIDER?.toLowerCase() === 'gcs' ||
    process.env.STORAGE_PROVIDER?.toLowerCase() === 'google' ||
    !!process.env.GCS_BUCKET_NAME ||
    !!process.env.GCS_PROJECT_ID
  ) {
    return 'Google Cloud Storage';
  }

  const endpoint =
    process.env.CLOUDFLARE_R2_ENDPOINT ||
    process.env.R2_ENDPOINT ||
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    '';
  if (endpoint || process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID) {
    return 'Cloudflare R2';
  }
  if (process.env.B2_ENDPOINT || process.env.B2_KEY_ID) {
    return 'Backblaze B2';
  }
  if (process.env.AWS_ENDPOINT_URL_S3 || process.env.AWS_ACCESS_KEY_ID) {
    return 'S3 Storage';
  }
  return 'Local Disk';
}

export function getB2Client(): S3Client | null {
  if (s3Client) return s3Client;

  // Check if GCS S3-interoperability HMAC is configured
  const isGcsHmac = !!(process.env.GCS_ACCESS_KEY_ID || process.env.GCS_HMAC_ACCESS_KEY);
  const endpoint =
    (isGcsHmac ? 'https://storage.googleapis.com' : undefined) ||
    process.env.CLOUDFLARE_R2_ENDPOINT ||
    process.env.R2_ENDPOINT ||
    (process.env.CLOUDFLARE_ACCOUNT_ID
      ? `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`
      : undefined) ||
    process.env.B2_ENDPOINT ||
    process.env.AWS_ENDPOINT_URL_S3;

  const region =
    (isGcsHmac ? 'auto' : undefined) ||
    process.env.CLOUDFLARE_R2_REGION ||
    process.env.R2_REGION ||
    (endpoint && endpoint.includes('r2.cloudflarestorage.com') ? 'auto' : undefined) ||
    process.env.B2_REGION ||
    process.env.AWS_REGION ||
    'auto';

  const keyId =
    process.env.GCS_ACCESS_KEY_ID ||
    process.env.GCS_HMAC_ACCESS_KEY ||
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ||
    process.env.R2_ACCESS_KEY_ID ||
    process.env.B2_KEY_ID ||
    process.env.AWS_ACCESS_KEY_ID;

  const appKey =
    process.env.GCS_SECRET_ACCESS_KEY ||
    process.env.GCS_HMAC_SECRET_KEY ||
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ||
    process.env.R2_SECRET_ACCESS_KEY ||
    process.env.B2_APPLICATION_KEY ||
    process.env.AWS_SECRET_ACCESS_KEY;

  if (!endpoint || !keyId || !appKey) {
    return null;
  }

  s3Client = new S3Client({
    endpoint,
    region,
    credentials: {
      accessKeyId: keyId,
      secretAccessKey: appKey,
    },
    forcePathStyle: true,
  });

  return s3Client;
}

export function isB2Configured(): boolean {
  if (isGcsConfigured()) {
    return true;
  }

  const endpoint =
    process.env.CLOUDFLARE_R2_ENDPOINT ||
    process.env.R2_ENDPOINT ||
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    process.env.B2_ENDPOINT ||
    process.env.AWS_ENDPOINT_URL_S3;

  const keyId =
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ||
    process.env.R2_ACCESS_KEY_ID ||
    process.env.B2_KEY_ID ||
    process.env.AWS_ACCESS_KEY_ID;

  const appKey =
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ||
    process.env.R2_SECRET_ACCESS_KEY ||
    process.env.B2_APPLICATION_KEY ||
    process.env.AWS_SECRET_ACCESS_KEY;

  const bucket =
    process.env.CLOUDFLARE_R2_BUCKET_NAME ||
    process.env.R2_BUCKET_NAME ||
    process.env.B2_BUCKET_NAME ||
    process.env.AWS_BUCKET_NAME;

  return !!(endpoint && keyId && appKey && bucket);
}

export function getB2BucketName(): string {
  if (isGcsConfigured()) {
    return getGcsBucketName();
  }

  return (
    process.env.CLOUDFLARE_R2_BUCKET_NAME ||
    process.env.R2_BUCKET_NAME ||
    process.env.B2_BUCKET_NAME ||
    process.env.AWS_BUCKET_NAME ||
    ''
  );
}

/**
 * Generates a presigned upload URL allowing the client browser to upload
 * files of any size directly to Google Cloud Storage or S3/B2.
 */
export async function createPresignedUploadUrl(
  key: string,
  contentType: string = 'application/octet-stream',
  expiresInSeconds: number = 3600
): Promise<string> {
  // If native GCS is configured, use official Google Cloud Storage signed URL
  if (isGcsConfigured()) {
    return await createGcsPresignedUploadUrl(key, contentType, expiresInSeconds);
  }

  const client = getB2Client();
  const bucket = getB2BucketName();

  if (!client || !bucket) {
    throw new Error('Cloud Storage is not configured. Missing GCS, R2, or B2 credentials.');
  }

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });

  return await getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

/**
 * Streams/downloads a file from Google Cloud Storage or S3/B2 as a Buffer on the server side.
 */
export async function downloadFileFromB2(key: string): Promise<Buffer> {
  // If native GCS is configured, download via official Google Cloud Storage client
  if (isGcsConfigured()) {
    return await downloadFileFromGcs(key);
  }

  const client = getB2Client();
  const bucket = getB2BucketName();

  if (!client || !bucket) {
    throw new Error('Cloud Storage is not configured.');
  }

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  const response = await client.send(command);
  if (!response.Body) {
    throw new Error(`File ${key} in bucket ${bucket} is empty or missing body.`);
  }

  const streamToBuffer = async (stream: any): Promise<Buffer> => {
    const chunks: Uint8Array[] = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  };

  return await streamToBuffer(response.Body);
}
