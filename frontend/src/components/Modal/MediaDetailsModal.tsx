import React, { useEffect } from "react";
import {
    X,
    Trash2,
    Video,
    Music,
    Eye,
    Clock,
    HardDrive,
    FileType,
    Calendar,
    User,
    Film,
} from "lucide-react";
import { fileSizeFormat, mediaDurationFormat } from "../../utils";
import { useMutation } from "@tanstack/react-query";
import api from "../../api/axios";
export interface MediaOwnerDetails {
    _id: string;
    mediaName: string;
    mediaType: "video" | "audio" | string;
    resourceType?: string;
    artist?: {
        artistName?: string;
        artistObjectID?: string;
        artistUserID?: string;
    };
    mediaDetails?: {
        format?: string;
        duration?: number;
        size?: number;
        mimeType?: string;
    };
    fileStatus?: string;
    createdAt?: string;
    playCount?: number;
    aboutMediaInfo?: string;
}

interface MediaDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    media: MediaOwnerDetails | null | undefined;
    onDelete?: (media: MediaOwnerDetails) => void;
}

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
    UPLOADING: {
        bg: "bg-uploading-bg",
        text: "text-uploading-text",
    },
    UPLOADED: {
        bg: "bg-uploaded-bg",
        text: "text-uploaded-text",
    },
    QUEUED: {
        bg: "bg-queued-bg",
        text: "text-queued-text",
    },
    PROCESSING: {
        bg: "bg-processing-bg",
        text: "text-processing-text",
    },
    READY: {
        bg: "bg-ready-bg",
        text: "text-ready-text",
    },
    FAILED: {
        bg: "bg-failed-bg/20 border border-failed-bg/40",
        text: "text-failed-text",
    },
};

const MediaDetailsModal = ({
    isOpen,
    onClose,
    media,
}: MediaDetailsModalProps): React.JSX.Element | null => {


    const { isPending, isError, error, mutate } = useMutation({
        mutationFn: async (id: string) => {
            const response = await api.delete(`/media/${id}`);
            return response;
        },
        onSuccess: () => {
            onClose();
        }
    });

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen || !media) return null;

    const isVideo = media.mediaType === "video";
    const statusKey = (media.fileStatus || "").toUpperCase();
    const statusBadge = STATUS_STYLES[statusKey] ?? {
        bg: "bg-container",
        text: "text-text_label",
    };

    const formattedSize =
        media.mediaDetails?.size != null
            ? Object.values(fileSizeFormat(media.mediaDetails.size)).join(" ")
            : "—";

    const formattedDuration =
        media.mediaDetails?.duration != null
            ? mediaDurationFormat(media.mediaDetails.duration)
            : "—";

    const formattedDate = media.createdAt
        ? new Date(media.createdAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
        })
        : "—";

    const formatLabel =
        media.mediaDetails?.format?.toUpperCase() ||
        media.mediaDetails?.mimeType ||
        "—";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center
            bg-black/70 backdrop-blur-sm p-2 sm:p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-2xl max-h-[90vh] sm:max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-surface_1 border border-container text-text_primary shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 border-b border-container bg-page_bg/40 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-custom_blue shrink-0" />
                        <h2 className="text-base sm:text-lg font-semibold text-text_primary truncate">
                            Media Details
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="p-1.5 rounded-lg text-text_label hover:text-text_primary hover:bg-container transition-colors cursor-pointer"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-5">
                    {/* Preview Banner + Title + Status */}
                    <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-dark_blue/75 border border-custom_purple/25">
                        <div className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-page_bg border border-container shrink-0">
                            <img
                                src="/thumbnail.png"
                                alt={media.mediaName}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        <div className="flex flex-col justify-between gap-3 min-w-0 flex-1">
                            <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${isVideo
                                            ? "bg-surface_1 text-custom_blue border border-custom_blue/30"
                                            : "bg-surface_2 text-custom_pink border border-custom_pink/30"
                                            }`}
                                    >
                                        {isVideo ? <Video size={13} /> : <Music size={13} />}
                                        {media.mediaType}
                                    </span>

                                    {media.fileStatus && (
                                        <span
                                            className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusBadge.bg} ${statusBadge.text}`}
                                        >
                                            {media.fileStatus}
                                        </span>
                                    )}
                                </div>

                                <h3
                                    title={media.mediaName}
                                    className="text-lg sm:text-xl font-bold text-text_primary break-words"
                                >
                                    {media.mediaName}
                                </h3>
                            </div>

                            {media.artist?.artistName && (
                                <div className="flex items-center gap-2 text-xs sm:text-sm text-text_label min-w-0">
                                    <User size={14} className="text-custom_purple shrink-0" />
                                    <span className="truncate">
                                        {media.artist.artistName}
                                        {media.artist.artistUserID ? ` (@${media.artist.artistUserID})` : ""}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3 rounded-xl bg-page_bg/60 border border-container">
                            <div className="flex items-center gap-1.5 text-xs text-text_label mb-1">
                                <Eye size={13} className="text-custom_blue shrink-0" />
                                <span>Plays</span>
                            </div>
                            <p className="text-sm sm:text-base font-semibold text-text_primary tabular-nums">
                                {media.playCount ?? 0}
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-page_bg/60 border border-container">
                            <div className="flex items-center gap-1.5 text-xs text-text_label mb-1">
                                <Clock size={13} className="text-custom_purple shrink-0" />
                                <span>Duration</span>
                            </div>
                            <p className="text-sm sm:text-base font-semibold text-text_primary tabular-nums">
                                {formattedDuration}
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-page_bg/60 border border-container">
                            <div className="flex items-center gap-1.5 text-xs text-text_label mb-1">
                                <HardDrive size={13} className="text-custom_pink shrink-0" />
                                <span>Size</span>
                            </div>
                            <p className="text-sm sm:text-base font-semibold text-text_primary tabular-nums truncate">
                                {formattedSize}
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-page_bg/60 border border-container">
                            <div className="flex items-center gap-1.5 text-xs text-text_label mb-1">
                                <FileType size={13} className="text-custom_blue shrink-0" />
                                <span>Format</span>
                            </div>
                            <p className="text-sm sm:text-base font-semibold text-text_primary truncate">
                                {formatLabel}
                            </p>
                        </div>
                    </div>

                    {/* Upload Date & About */}
                    <div className="space-y-3 p-4 rounded-2xl bg-page_bg/50 border border-container">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="inline-flex items-center gap-1.5 text-text_label">
                                <Calendar size={14} className="text-custom_purple" />
                                Uploaded on
                            </span>
                            <span className="font-medium text-text_primary">{formattedDate}</span>
                        </div>

                        {media.aboutMediaInfo && (
                            <div className="pt-3 border-t border-container space-y-1.5">
                                <div className="flex items-center gap-1.5 text-xs font-medium text-text_label">
                                    <Film size={13} className="text-custom_blue" />
                                    <span>About</span>
                                </div>
                                <p className="text-xs sm:text-sm text-text_label leading-relaxed">
                                    {media.aboutMediaInfo}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer with Delete Button (UI only) */}
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 px-4 py-3.5 sm:px-6 border-t border-container bg-page_bg/40 shrink-0">
                    <button
                        disabled={isPending}
                        type="button"
                        onClick={() => mutate(media._id)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-error/15 hover:bg-error/25 text-error border border-error/35 text-sm font-semibold transition-colors cursor-pointer"
                    >
                        <Trash2 size={16} />
                        {
                            isPending ? (
                                <span>Deleting Media</span>
                            ) : (
                                <span>Delete Media</span>
                            )
                        }
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-container hover:bg-dark_blue text-text_primary text-sm font-medium transition-colors cursor-pointer"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MediaDetailsModal;