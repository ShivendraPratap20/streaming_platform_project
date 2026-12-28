import { createContext, useContext } from "react";


interface Upload {
    id: string;
    file: File;
    thumbnail?: File | null;
    about: string;
    progress: number;
    signal: AbortSignal;
    status: 'UPLOADING' | 'COMPLETED' | 'FAILED';
};

type UploadContextType = {
    uploads: Upload[];
    startUpload: (data: { 
        file: File; 
        thumbnail?: File | null; 
        about: string,
        signal: AbortSignal, 
    }) => void;
};

const MediaUploadContext = createContext<UploadContextType | null>(null);


const useMediaUploadContext = () => {
    const context = useContext(MediaUploadContext);
    if (!context) {
        throw new Error("useMediaUploadContext must be used within a MediaUploadProvider");
    }
    return context;
};

export { MediaUploadContext, useMediaUploadContext };
export type { Upload, UploadContextType };