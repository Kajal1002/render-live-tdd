import { Storage, GetSignedUrlConfig } from '@google-cloud/storage';
import path from 'path';
import fs from 'fs';

let gcsStorageInstance: Storage | null = null;

/**
 * Returns the configured GCS bucket name.
 */
export function getGcsBucketName(): string {
  return (
    process.env.GCS_BUCKET_NAME ||
    process.env.GOOGLE_CLOUD_STORAGE_BUCKET ||
    process.env.GCP_STORAGE_BUCKET ||
    ''
  );
}

/**
 * Returns the configured Google Cloud Project ID.
 */
export function getGcsProjectId(): string {
  return (
    process.env.GCS_PROJECT_ID ||
    process.env.GOOGLE_CLOUD_PROJECT ||
    process.env.GCP_PROJECT_ID ||
    ''
  );
}

/**
 * Checks whether Google Cloud Storage is configured with required credentials and a bucket.
 */
export function isGcsConfigured(): boolean {
  const bucket = getGcsBucketName();
  if (!bucket) return false;

  // 1. Service Account JSON file path
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    return true;
  }

  // 2. Inline Credentials JSON
  if (process.env.GCS_CREDENTIALS_JSON) {
    try {
      const parsed = JSON.parse(process.env.GCS_CREDENTIALS_JSON);
      if (parsed.client_email && parsed.private_key) return true;
    } catch {
      // invalid JSON
    }
  }

  // 3. Explicit Service Account credentials
  if (process.env.GCS_CLIENT_EMAIL && process.env.GCS_PRIVATE_KEY) {
    return true;
  }

  // 4. S3-interoperability HMAC credentials for GCS
  if (
    (process.env.GCS_ACCESS_KEY_ID || process.env.GCS_HMAC_ACCESS_KEY) &&
    (process.env.GCS_SECRET_ACCESS_KEY || process.env.GCS_HMAC_SECRET_KEY)
  ) {
    return true;
  }

  // 5. Default credentials in GCP environment / ADC
  if (getGcsProjectId() && bucket) {
    return true;
  }

  return false;
}

/**
 * Initializes and caches the official @google-cloud/storage Storage client.
 */
export function getGcsClient(): Storage | null {
  if (gcsStorageInstance) return gcsStorageInstance;

  try {
    const projectId = getGcsProjectId() || undefined;

    // Option 1: File path to Service Account JSON
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
      gcsStorageInstance = new Storage({
        keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
        projectId,
      });
      return gcsStorageInstance;
    }

    // Option 2: Inline Service Account JSON
    if (process.env.GCS_CREDENTIALS_JSON) {
      try {
        const credentials = JSON.parse(process.env.GCS_CREDENTIALS_JSON);
        gcsStorageInstance = new Storage({
          credentials,
          projectId: credentials.project_id || projectId,
        });
        return gcsStorageInstance;
      } catch (err) {
        console.warn('[GCS] Failed to parse GCS_CREDENTIALS_JSON:', err);
      }
    }

    // Option 3: Separate email & private key
    if (process.env.GCS_CLIENT_EMAIL && process.env.GCS_PRIVATE_KEY) {
      const privateKey = process.env.GCS_PRIVATE_KEY.replace(/\\n/g, '\n');
      gcsStorageInstance = new Storage({
        credentials: {
          client_email: process.env.GCS_CLIENT_EMAIL,
          private_key: privateKey,
        },
        projectId,
      });
      return gcsStorageInstance;
    }

    // Option 4: ADC / ambient environment credentials
    if (projectId || getGcsBucketName()) {
      gcsStorageInstance = new Storage({
        projectId,
      });
      return gcsStorageInstance;
    }
  } catch (err: any) {
    console.error('[GCS] Error initializing Storage client:', err.message);
  }

  return null;
}

/**
 * Uploads a local file directly to Google Cloud Storage.
 */
export async function uploadFileToGcs(
  localFilePath: string,
  destinationKey: string,
  contentType?: string
): Promise<{ success: boolean; storageKey: string; gcsUri: string; bucket: string }> {
  const client = getGcsClient();
  const bucketName = getGcsBucketName();

  if (!client || !bucketName) {
    throw new Error('Google Cloud Storage is not configured. Set GCS_BUCKET_NAME and service credentials in .env.local.');
  }

  const bucket = client.bucket(bucketName);
  const file = bucket.file(destinationKey);

  await bucket.upload(localFilePath, {
    destination: destinationKey,
    metadata: {
      contentType: contentType || 'application/octet-stream',
    },
    resumable: true,
  });

  return {
    success: true,
    storageKey: destinationKey,
    gcsUri: `gs://${bucketName}/${destinationKey}`,
    bucket: bucketName,
  };
}

/**
 * Uploads an in-memory Buffer directly to Google Cloud Storage.
 */
export async function uploadBufferToGcs(
  buffer: Buffer,
  destinationKey: string,
  contentType: string = 'application/octet-stream'
): Promise<{ success: boolean; storageKey: string; gcsUri: string; bucket: string }> {
  const client = getGcsClient();
  const bucketName = getGcsBucketName();

  if (!client || !bucketName) {
    throw new Error('Google Cloud Storage is not configured.');
  }

  const bucket = client.bucket(bucketName);
  const file = bucket.file(destinationKey);

  await file.save(buffer, {
    metadata: {
      contentType,
    },
    resumable: false,
  });

  return {
    success: true,
    storageKey: destinationKey,
    gcsUri: `gs://${bucketName}/${destinationKey}`,
    bucket: bucketName,
  };
}

/**
 * Generates a V4 signed PUT upload URL allowing browser direct-upload to Google Cloud Storage.
 */
export async function createGcsPresignedUploadUrl(
  destinationKey: string,
  contentType: string = 'application/octet-stream',
  expiresInSeconds: number = 3600
): Promise<string> {
  const client = getGcsClient();
  const bucketName = getGcsBucketName();

  if (!client || !bucketName) {
    throw new Error('Google Cloud Storage is not configured.');
  }

  const bucket = client.bucket(bucketName);
  const file = bucket.file(destinationKey);

  const options: GetSignedUrlConfig = {
    version: 'v4',
    action: 'write',
    expires: Date.now() + expiresInSeconds * 1000,
    contentType,
  };

  const [signedUrl] = await file.getSignedUrl(options);
  return signedUrl;
}

/**
 * Generates a signed GET URL to view or download a file from Google Cloud Storage.
 */
export async function createGcsSignedReadUrl(
  destinationKey: string,
  expiresInSeconds: number = 3600
): Promise<string> {
  const client = getGcsClient();
  const bucketName = getGcsBucketName();

  if (!client || !bucketName) {
    throw new Error('Google Cloud Storage is not configured.');
  }

  const bucket = client.bucket(bucketName);
  const file = bucket.file(destinationKey);

  const options: GetSignedUrlConfig = {
    version: 'v4',
    action: 'read',
    expires: Date.now() + expiresInSeconds * 1000,
  };

  const [signedUrl] = await file.getSignedUrl(options);
  return signedUrl;
}

/**
 * Downloads a file from Google Cloud Storage as a Buffer.
 */
export async function downloadFileFromGcs(destinationKey: string): Promise<Buffer> {
  const client = getGcsClient();
  const bucketName = getGcsBucketName();

  if (!client || !bucketName) {
    throw new Error('Google Cloud Storage is not configured.');
  }

  const bucket = client.bucket(bucketName);
  const file = bucket.file(destinationKey);

  const [contents] = await file.download();
  return contents;
}
