import { NextResponse } from 'next/server';
import {
  isGcsConfigured,
  getGcsBucketName,
  getGcsProjectId,
} from '@/lib/storage/gcs';
import { getStorageProviderName, isB2Configured } from '@/lib/storage/b2';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const gcsReady = isGcsConfigured();
  const provider = getStorageProviderName();
  const bucketName = getGcsBucketName();
  const projectId = getGcsProjectId();

  return NextResponse.json({
    activeProvider: provider,
    gcs: {
      isConfigured: gcsReady,
      bucketName: bucketName || null,
      projectId: projectId || null,
      freeTierHighlights: {
        standardStorage: '5 GiB / month free',
        classAOperations: '5,000 operations / month free',
        classBOperations: '50,000 operations / month free',
        networkEgress: '100 GiB / month free (to most regions)',
        retrievalFee: 'No retrieval fees for standard storage',
      },
      envVariablesSupported: [
        'GCS_BUCKET_NAME (e.g. my-tdd-documents-bucket)',
        'GOOGLE_APPLICATION_CREDENTIALS (path to service account JSON)',
        'GCS_CREDENTIALS_JSON (inline JSON string of service account)',
        'GCS_PROJECT_ID, GCS_CLIENT_EMAIL, GCS_PRIVATE_KEY',
        'GCS_ACCESS_KEY_ID, GCS_SECRET_ACCESS_KEY (HMAC interoperability)',
      ],
    },
    cloudStorageReady: isB2Configured(),
  });
}
