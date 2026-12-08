import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { createUploadRecord, updateUploadStatus } from '@/lib/db/storage-db';
import { isGcsConfigured, uploadFileToGcs } from '@/lib/storage/gcs';
import { getStorageProviderName } from '@/lib/storage/b2';

const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const chunk = formData.get('chunk') as File | null;
    const uploadId = formData.get('uploadId') as string;
    const chunkIndex = parseInt(formData.get('chunkIndex') as string, 10);
    const totalChunks = parseInt(formData.get('totalChunks') as string, 10);
    const fileName = formData.get('fileName') as string;
    const fileSize = parseInt(formData.get('fileSize') as string, 10);
    const projectName = (formData.get('projectName') as string) || '';
    const clientName = (formData.get('clientName') as string) || '';

    if (!chunk || !uploadId || isNaN(chunkIndex) || isNaN(totalChunks) || !fileName) {
      return NextResponse.json(
        { error: 'Missing required chunk upload parameters' },
        { status: 400 }
      );
    }

    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const targetFilePath = path.join(UPLOADS_DIR, `${uploadId}_${sanitizedFileName}`);

    // Convert chunk Blob/File to Buffer
    const arrayBuffer = await chunk.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // If first chunk, create file and insert SQL DB record
    if (chunkIndex === 0) {
      fs.writeFileSync(targetFilePath, buffer);
      createUploadRecord({
        id: uploadId,
        fileName,
        fileSizeBytes: fileSize,
        fileType: chunk.type,
        filePath: targetFilePath,
        projectName,
        clientName,
        status: 'uploading',
      });
    } else {
      // Append subsequent chunks directly to disk
      fs.appendFileSync(targetFilePath, buffer);
    }

    const isComplete = chunkIndex === totalChunks - 1;
    const progressPercent = Math.round(((chunkIndex + 1) / totalChunks) * 100);

    let gcsUri: string | undefined;
    const activeProvider = getStorageProviderName();

    if (isComplete) {
      updateUploadStatus(uploadId, 'uploaded');

      // If Google Cloud Storage is configured, sync assembled file directly to GCS
      if (isGcsConfigured()) {
        try {
          const destinationKey = `tdd-uploads/${uploadId}/${sanitizedFileName}`;
          const gcsRes = await uploadFileToGcs(targetFilePath, destinationKey, chunk.type);
          gcsUri = gcsRes.gcsUri;
          console.log(`[Storage] Synced ${fileName} to Google Cloud Storage: ${gcsUri}`);
        } catch (gcsErr: any) {
          console.warn(`[Storage] GCS sync notice: ${gcsErr.message}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      completed: isComplete,
      chunkIndex,
      totalChunks,
      progress: progressPercent,
      uploadId,
      filePath: isComplete ? targetFilePath : undefined,
      gcsUri,
      storageProvider: activeProvider,
    });
  } catch (err: any) {
    console.error('Chunk upload error:', err);
    return NextResponse.json(
      { error: err.message || 'Chunk upload failed' },
      { status: 500 }
    );
  }
}
