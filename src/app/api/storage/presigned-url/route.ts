import { NextRequest, NextResponse } from 'next/server';
import { createPresignedUploadUrl, isB2Configured, getStorageProviderName } from '@/lib/storage/b2';
import { getDbPool, ensureUploadsTable } from '@/lib/db/mysql';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fileName, fileType, fileSize, projectName, clientName } = body as {
      fileName: string;
      fileType?: string;
      fileSize: number;
      projectName?: string;
      clientName?: string;
    };

    if (!fileName || !fileSize) {
      return NextResponse.json(
        { error: 'fileName and fileSize are required' },
        { status: 400 }
      );
    }

    const b2Ready = isB2Configured();
    const uploadId = `upl_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
    const sanitizedName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageKey = `tdd-uploads/${uploadId}/${sanitizedName}`;

    let presignedUrl: string | null = null;
    if (b2Ready) {
      presignedUrl = await createPresignedUploadUrl(
        storageKey,
        fileType || 'application/octet-stream',
        3600 // 1 hour expiry
      );
    }

    // Attempt to store in MySQL if DB is configured
    const db = getDbPool();
    if (db) {
      await ensureUploadsTable();
      try {
        await db.execute(
          `INSERT INTO document_uploads 
            (id, project_name, client_name, file_name, file_size_bytes, file_type, storage_key, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uploadId,
            projectName || null,
            clientName || null,
            fileName,
            fileSize,
            fileType || null,
            storageKey,
            'uploading',
          ]
        );
      } catch (dbErr) {
        console.warn('MySQL upload registration notice:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      uploadId,
      storageKey,
      presignedUrl,
      b2Configured: b2Ready,
      provider: getStorageProviderName(),
      mysqlConfigured: !!db,
    });
  } catch (err: any) {
    console.error('Presigned URL error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to create upload URL' },
      { status: 500 }
    );
  }
}
