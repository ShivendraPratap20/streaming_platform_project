import React from "react";
import { VideoIcon } from "lucide-react";
import { useModalContext } from "../context/ModalContext";

export type UploadStatus = "uploading" | "uploaded" | "failed";

export interface UploadItem {
    id: string;
    fileName: string;
    thumbnailUrl?: string;
    fileSize: string; 
    progress: number;
    status?: UploadStatus;
}

export interface UploadStatusCardProps {
    items: UploadItem[];
    maxVisibleItems?: number;
}

const statusConfig: Record<UploadStatus, { label: string; badgeClass: string; barClass: string }> = {
    uploading: {
        label: "Uploading",
        badgeClass: "bg-uploading-bg/20 text-uploading-bg",
        barClass: "bg-gradient-to-r from-custom_blue to-custom_purple",
    },
    uploaded: {
        label: "Uploaded",
        badgeClass: "bg-uploaded-bg/20 text-uploaded-bg",
        barClass: "bg-uploaded-bg",
    },
    failed: {
        label: "Failed",
        badgeClass: "bg-failed-bg/20 text-failed-text",
        barClass: "bg-failed-bg",
    },
};

const UploadItemRow = ({ item }: { item: UploadItem }): React.JSX.Element => {
    const clampedProgress = Math.min(100, Math.max(0, Math.round(item.progress)));
    const { label, badgeClass, barClass } = statusConfig[item.status ?? "uploading"];

    return (
        <div className="bg-surface_1/80 border border-dark_blue/80 rounded-lg p-2 flex flex-col gap-1.5 w-full shrink-0">
            {/* Top Row: Thumbnail + File Details */}
            <div className="flex items-center gap-2 min-w-0">
                <div className="relative w-8 h-8 rounded-md overflow-hidden shrink-0 bg-page_bg border border-dark_blue flex items-center justify-center">
                    {item.thumbnailUrl ? (
                        <img
                            src={item.thumbnailUrl}
                            alt={item.fileName}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <VideoIcon className="w-4 h-4 text-text_label" />
                    )}
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                    <p
                        className="text-xs font-medium text-text_primary truncate"
                        title={item.fileName}
                    >
                        {item.fileName}
                    </p>
                    <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="text-[10px] text-text_label truncate">
                            {item.fileSize}
                        </span>
                        <span
                            className={`text-[10px] font-medium px-1.5 py-0.2 rounded-full shrink-0 ${badgeClass}`}
                        >
                            {label}
                        </span>
                    </div>
                </div>
            </div>

            {/* Bottom Row: Progress Bar + Percentage */}
            <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-page_bg rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-300 ease-out ${barClass}`}
                        style={{ width: `${clampedProgress}%` }}
                    />
                </div>
                <span className="text-[10px] font-semibold text-text_primary tabular-nums shrink-0 w-7 text-right">
                    {clampedProgress}%
                </span>
            </div>
        </div>
    );
};

const UploadStatusCard = ({
    items,
    maxVisibleItems = 3,
}: UploadStatusCardProps): React.JSX.Element | null => {

    if (items.length === 0) return null;

    const { openModal }: { openModal: (param:string) => void} = useModalContext();

    const activeCount = items.filter(
        (item) => item.status === "uploading"
    ).length;

    return (
        <div className="bg-container border border-dark_blue rounded-xl p-2.5 hidden lg:flex flex-col gap-2 w-full min-w-0 shrink-0 shadow-md">

            <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-uploading-bg shrink-0" />
                    <span className="text-[11px] font-semibold text-text_label truncate">
                        {activeCount > 0 ? `${activeCount} Active` : `${items.length} File${items.length > 1 ? "s" : ""}`}
                    </span>
                </div>

                
            </div>

            <div
                className="flex flex-col gap-2 max-h-60"
            >
                {items.map((item) => (
                <UploadItemRow key={item.id} item={item} />
                ))}
            </div>
            <p
            className="text-text_label cursor-pointer"
            onClick={() => openModal('uploadingDetailsModal')}>2 more active file</p>
        </div>
    );
};

export default UploadStatusCard;