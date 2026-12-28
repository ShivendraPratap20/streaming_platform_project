



type UploadStatus = "uploading" | "uploaded" | "failed";


interface UploadItem {
    id: string;
    fileName: string;
    thumbnailUrl?: string;
    fileSize: string; 
    progress: number;
    status?: UploadStatus;
}

interface UploadingDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const UploadingDetailsModal = ({ isOpen, onClose }: UploadingDetailsModalProps) => {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg bg-surface_1 border border-container rounded-2xl shadow-2xl max-h-full overflow-y-auto text-text_primary"
                onClick={(e) => e.stopPropagation()}
            >
                <h2>Uploading Details</h2>
                <p> items</p>
                <button onClick={onClose}>Close</button>
            </div>
        </div>
    );
};

export default UploadingDetailsModal;