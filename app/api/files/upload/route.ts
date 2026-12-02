// app/api/files/upload/route.ts
import { authOptions } from "@/lib/auth";
import fs from 'fs';
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import File from '../../../../models/File';
import connectDB from '../../../utils/connectDB';
import { getUserFolder } from '../../../utils/fileHelpers';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  try {
    const data = await req.formData();
    const file = data.get('file') as File;
    const projectId = data.get('projectId') as string;

    if (!file) return NextResponse.json({ success: false, message: 'No file uploaded' }, { status: 400 });

    const userFolder = getUserFolder(session.user.id);
    const filePath = path.join(userFolder, file.name);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filePath, buffer);

    const newFile = await File.create({
      filename: file.name,
      path: filePath,
      owner: session.user.id,
      project: projectId || undefined,
    });

    return NextResponse.json({ success: true, file: newFile });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
