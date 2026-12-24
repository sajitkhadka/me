import { randomUUID } from 'crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'fs/promises';
import path from 'path';

// Images are plain files named by id, with no extension: the type is read from the file's first bytes.
// Ids are Google Drive file ids for images from before the move (ADR 0002) and UUIDs for newer ones.
const imageDir = () => process.env.IMAGE_DIR || path.join(process.cwd(), 'data', 'images');

const isValidId = (id: string) => /^[A-Za-z0-9_-]{1,128}$/.test(id);

export interface ImageType {
    contentType: string;
    extension: string;
}

// Raster formats only. SVG is left out on purpose: it can carry scripts and would run on this origin.
export function detectImageType(data: Buffer): ImageType | null {
    const ascii = (start: number, end: number) => data.toString('latin1', start, end);
    if (ascii(0, 8) === '\x89PNG\r\n\x1a\n') return { contentType: 'image/png', extension: 'png' };
    if (ascii(0, 3) === '\xff\xd8\xff') return { contentType: 'image/jpeg', extension: 'jpg' };
    if (['GIF87a', 'GIF89a'].includes(ascii(0, 6))) return { contentType: 'image/gif', extension: 'gif' };
    if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return { contentType: 'image/webp', extension: 'webp' };
    if (['ftypavif', 'ftypavis'].includes(ascii(4, 12))) return { contentType: 'image/avif', extension: 'avif' };
    return null;
}

/** Stores an image and returns its id. */
export async function saveImage(data: Buffer): Promise<string> {
    const dir = imageDir();
    await mkdir(dir, { recursive: true });
    const id = randomUUID();
    // Write then rename, so a crash or a backup never sees half an image under its real name.
    const temp = path.join(dir, `.${id}.tmp`);
    try {
        await writeFile(temp, data, { flag: 'wx' });
        await rename(temp, path.join(dir, id));
    } catch (error) {
        await rm(temp, { force: true });
        throw error;
    }
    return id;
}

/** Returns null when there is no such image. */
export async function readImage(id: string): Promise<Buffer | null> {
    if (!isValidId(id)) return null;
    try {
        return await readFile(path.join(imageDir(), id));
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
        throw error;
    }
}
