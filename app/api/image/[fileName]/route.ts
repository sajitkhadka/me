import { NextRequest, NextResponse } from 'next/server';
import { detectImageType, readImage } from '@/lib/image-store';

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(_req: NextRequest, { params }: { params: Promise<{ fileName: string }> }) {
    const { fileName } = await params;
    try {
        const data = await readImage(fileName);
        const type = data && detectImageType(data);
        if (!data || !type) {
            return NextResponse.json({ error: 'Image not found' }, { status: 404, headers: NO_STORE });
        }

        return new NextResponse(new Uint8Array(data), {
            headers: {
                'Content-Type': type.contentType,
                'Content-Disposition': `inline; filename="${fileName}.${type.extension}"`,
                'X-Content-Type-Options': 'nosniff',
                // An id never changes its content.
                'Cache-Control': 'public, max-age=31536000, immutable',
            },
        });
    } catch (error) {
        console.error('Error reading file:', error);
        return NextResponse.json({ error: 'Error reading file' }, { status: 500, headers: NO_STORE });
    }
}
