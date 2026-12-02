// app/api/files/route.ts
import { authOptions } from "@/lib/auth";
import fs from 'fs';
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import File from '../../../models/File';
import connectDB from '../../utils/connectDB';
import { getUserFolder } from '../../utils/fileHelpers';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  try {
    // Optional: filter by projectId
    const url = new URL(req.url);
    const projectId = url.searchParams.get('projectId');

    const query: any = { owner: session.user.id };
    if (projectId) query.project = projectId;

    const files = await File.find(query).select('filename path createdAt').sort({ createdAt: -1 });

    return NextResponse.json({ success: true, files });
  } catch (error) {
    console.error('GET /api/files error:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  try {
    const { fileId } = await req.json();
    if (!fileId) {
      return NextResponse.json({ success: false, message: 'File ID is required' }, { status: 400 });
    }

    const file = await File.findOne({ _id: fileId, owner: session.user.id });
    if (!file) {
      return NextResponse.json({ success: false, message: 'File not found' }, { status: 404 });
    }

    // Delete file from filesystem safely
    const userFolder = getUserFolder(session.user.id);
    const filePath = path.join(userFolder, path.basename(file.path));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    // Delete from DB
    await file.deleteOne();

    return NextResponse.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/files error:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
