import { NextRequest, NextResponse } from 'next/server';
import { auth as getSession } from '@/auth';
import imageService from '@/db/image.service';
import { detectImageType, saveImage } from '@/lib/image-store';

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
    const session = await getSession();
    if (session?.user?.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    try {
        const formData = await request.formData();
        const file = formData.get('file');
        if (!(file instanceof File)) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }
        if (file.size > MAX_BYTES) {
            return NextResponse.json({ error: 'File is larger than 5 MB' }, { status: 413 });
        }

        const data = Buffer.from(await file.arrayBuffer());
        if (!detectImageType(data)) {
            return NextResponse.json({ error: 'Only PNG, JPEG, GIF, WebP and AVIF images are allowed' }, { status: 400 });
        }

        const fileId = await saveImage(data);
        const pendingImage = await imageService.createPendingImage(fileId);

        return NextResponse.json({ fileId, imageId: pendingImage.id });
    } catch (error) {
        console.error('Error uploading file:', error);
        return NextResponse.json({ error: 'Error uploading file' }, { status: 500 });
    }
}
