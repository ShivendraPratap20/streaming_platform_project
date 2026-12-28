import api from "../api/axios";

interface UploadMediaParams {
    file: File;
    thumbnail?: File | null;
    about: string;
    signal: AbortSignal;
    setProgress: (param: number) => void;
};


const UploadMedia = async (params: UploadMediaParams): Promise<any> => {
    const { file, thumbnail, about, signal, setProgress } = params;

    const formData = new FormData();
    formData.append("media", file);
    formData.append("mediaType", file.type.startsWith("audio") ? "audio" : "video");
    formData.append("aboutMediaInfo", about);

    if (thumbnail) {
        formData.append("thumbnail", thumbnail);
    }

    const response = await api.post("/media/upload", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
        signal,
        onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
                const percentage = Math.round(
                    (progressEvent.loaded * 100) / progressEvent.total
                );
                setProgress(percentage);
            }
        },
    });

    return response;
};

export default UploadMedia;

export type { UploadMediaParams };