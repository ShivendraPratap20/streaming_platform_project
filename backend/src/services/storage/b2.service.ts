import { Upload } from "@aws-sdk/lib-storage";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { b2Client, B2_BUCKET_NAME } from "../../config/b2.js";

import fs from "fs";
import path from "path";

const getContentType = (filePath: string) => {
    const ext = path.extname(filePath).toLowerCase();

    const types: Record<string, string> = {
        ".m3u8": "application/vnd.apple.mpegurl",
        ".ts": "video/mp2t",
        ".m4s": "video/iso.segment",
        ".mp4": "video/mp4",
        ".mp3": "audio/mpeg",
        ".aac": "audio/aac",
    };

    return types[ext] || "application/octet-stream";
};

export const uploadFile = async (
    filePath: string,
    key: string
) => {

    const upload = new Upload({
        client: b2Client,

        params: {
            Bucket: B2_BUCKET_NAME,
            Key: key,
            Body: fs.createReadStream(filePath),
            ContentType: getContentType(filePath),
            CacheControl: "private, max-age=3600",
        },

        queueSize: 2,
        partSize: 10 * 1024 * 1024,
    });

    await upload.done();

    return {
        key,
        success: true,
    };
};

export const verifyHlsMasterPlaylist = async (
    storageKey: string
) => {

    await b2Client.send(
        new HeadObjectCommand({
            Bucket: B2_BUCKET_NAME,
            Key: storageKey
        })
    );

    return true;
};

export const uploadHlsDirectory = async (
    localDirectory: string,
    mediaId: string,
    mediaType: "video" | "audio"
) => {

    const storagePrefix = `hls/${mediaType}/${mediaId}`;

    const files: string[] = [];

    // Collect all files recursively
    const collectFiles = async (directory: string) => {

        const entries = await fs.promises.readdir(
            directory,
            { withFileTypes: true }
        );

        for (const entry of entries) {

            const fullPath = path.join(directory, entry.name);

            if (entry.isDirectory()) {
                await collectFiles(fullPath);
            } else if (entry.isFile()) {
                files.push(fullPath);
            }
        }
    };

    await collectFiles(localDirectory);

    if (files.length === 0) {
        throw new Error("No HLS files found for upload");
    }

    // Upload maximum 5 files concurrently
    const concurrency = 5;

    let nextIndex = 0;

    const uploadWorker = async () => {

        while (true) {

            const index = nextIndex++;

            if (index >= files.length) return;

            const filePath = files[index];

            const relativePath = path
                .relative(localDirectory, filePath)
                .split(path.sep)
                .join("/");

            const storageKey =
                `${storagePrefix}/${relativePath}`;

            await uploadFile(
                filePath,
                storageKey
            );
        }
    };

    await Promise.all(
        Array.from(
            { length: Math.min(concurrency, files.length) },
            () => uploadWorker()
        )
    );

    const masterPlaylistKey =
        `${storagePrefix}/master.m3u8`;

    await verifyHlsMasterPlaylist(masterPlaylistKey);

    return {
        storagePrefix,
        totalFiles: files.length,
        masterPlaylistKey
    };

};
