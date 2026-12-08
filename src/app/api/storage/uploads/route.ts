import { NextResponse } from 'next/server';
import { getDbPool, ensureUploadsTable } from '@/lib/db/mysql';

export async function GET() {
  const db = getDbPool();
  if (!db) {
    return NextResponse.json({
      configured: false,
      message: 'MySQL is not configured in .env.local',
      uploads: [],
    });
  }

  try {
    await ensureUploadsTable();
    const [rows] = await db.query(
      `SELECT id, project_name, client_name, file_name, file_size_bytes, file_type, status, created_at, updated_at
       FROM document_uploads
       ORDER BY created_at DESC
       LIMIT 50`
    );

    return NextResponse.json({
      configured: true,
      uploads: rows,
    });
  } catch (err: any) {
    console.error('Failed to list uploads from MySQL:', err);
    return NextResponse.json(
      { configured: true, error: err.message, uploads: [] },
      { status: 500 }
    );
  }
}
