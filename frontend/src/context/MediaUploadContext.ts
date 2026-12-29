import { createContext, useContext } from "react";


type UploadStatus = 'UPLOADING' | 'COMPLETED' | 'FAILED';
interface Upload {
    id: string;
    file: File;
    thumbnail?: File | null;
    about: string;
    progress: number;
    signal: AbortSignal;
    status: UploadStatus;
};

interface UploadFileParams {
    file: File;
    thumbnail?: File | null;
    about: string;
    signal: AbortSignal;
}

type UploadContextType = {
    uploads: Upload[];
    startUpload: (data: UploadFileParams) => void;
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
export type { Upload, UploadContextType, UploadFileParams, UploadStatus };