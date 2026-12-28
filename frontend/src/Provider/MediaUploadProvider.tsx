import { useState } from 'react';
import uploadMedia from '../services/mediaUpload.service';
import { MediaUploadContext } from '../context/MediaUploadContext';

interface Upload {
    id: string;
    file: File;
    thumbnail?: File | null;
    about: string;
    progress: number;
    signal: AbortSignal;
    status: 'UPLOADING' | 'COMPLETED' | 'FAILED';
};

const MediaUploadProvider = ({ children }: { children: React.ReactNode }) => {
    const [uploads, setUploads] = useState<Upload[]>([]);

    const startUpload = async (data: { file: File; thumbnail?: File | null; about: string, signal: AbortSignal }) => {
        const newUpload: Upload = {
            id: crypto.randomUUID(),
            file: data.file,
            thumbnail: data.thumbnail || null,
            about: data.about,
            progress: 0,
            signal: data.signal,
            status: 'UPLOADING',
        };

        setUploads((prevUploads) => [...prevUploads, newUpload]);

        try {
            await uploadMedia({
                file: data.file,
                thumbnail: data.thumbnail || null,
                about: data.about,
                signal: data.signal,
                setProgress: (progress:number) => {
                    setUploads((prevUploads) =>
                        prevUploads.map((upload) =>
                            upload.id === newUpload.id ? { ...upload, progress } : upload
                        )
                    );
                },
            });

            setUploads((prevUploads) =>
                prevUploads.map((upload) =>
                    upload.id === newUpload.id ? { ...upload, status: 'COMPLETED' } : upload
                )
            );
        }catch (error) {
            console.error('Error uploading media:', error);
            setUploads((prevUploads) =>
                prevUploads.map((upload) =>
                    upload.id === newUpload.id ? { ...upload, status: 'FAILED' } : upload
                )
            );
            throw error;
        }
    };
   return (
        <MediaUploadContext.Provider value={{ uploads, startUpload }}>
            {children}
        </MediaUploadContext.Provider>
    );
};

export default MediaUploadProvider;