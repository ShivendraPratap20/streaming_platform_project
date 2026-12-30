import React, { useEffect, useState } from "react";
import {
    X,
    Trash2,
    Pencil,
    Video,
    Music,
    Eye,
    Clock,
    HardDrive,
    FileType,
    Calendar,
    User,
    Film,
    Upload,
    Save,
} from "lucide-react";
import { useFormik } from "formik";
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
    thumbnailUrl?: string;
}

interface MediaDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    media: MediaOwnerDetails | null | undefined;
    onDelete?: (media: MediaOwnerDetails) => void;
    onUpdated?: (updatedMedia: unknown) => void;
}

interface EditMediaFormValues {
    mediaName: string;
    aboutMediaInfo: string;
    thumbnailFile: File | null;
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
    const [isEditing, setIsEditing] = useState(false);
    const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

    const {
        isPending: isDeleting,
        isError: isDeleteError,
        error: deleteError,
        mutate: deleteMedia,
    } = useMutation({
        mutationFn: async (id: string) => {
            const response = await api.delete(`/media/${id}`);
            return response;
        },
        onSuccess: () => {
            onClose();
        },
    });

    const {
        isPending: isUpdating,
        isError: isUpdateError,
        error: updateError,
        mutateAsync: updateMedia,
    } = useMutation({
        mutationFn: async ({
            id,
            values,
        }: {
            id: string;
            values: EditMediaFormValues;
        }) => {
            const formData = new FormData();
            formData.append("mediaName", values.mediaName.trim());
            formData.append("aboutMediaInfo", values.aboutMediaInfo.trim());
            if (values.thumbnailFile) {
                formData.append("thumbnail", values.thumbnailFile);
            }

            const response = await api.put(`/media/${id}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            return response.data;
        },
        onSuccess: () => {
            setIsEditing(false);
            onClose();
        },
    });

    const formik = useFormik<EditMediaFormValues>({
        enableReinitialize: true,
        initialValues: {
            mediaName: media?.mediaName ?? "",
            aboutMediaInfo: media?.aboutMediaInfo ?? "",
            thumbnailFile: null,
        },
        validate: (values) => {
            const errors: Partial<Record<keyof EditMediaFormValues, string>> = {};
            if (!values.mediaName.trim()) {
                errors.mediaName = "Media name is required.";
            }
            if (values.thumbnailFile) {
                const validTypes = ["image/jpeg", "image/png", "image/webp"];
                if (!validTypes.includes(values.thumbnailFile.type)) {
                    errors.thumbnailFile = "Please select a JPG, PNG, or WebP image.";
                }
            }
            return errors;
        },
        onSubmit: async (values) => {
            if (!media?._id) return;
            await updateMedia({ id: media._id, values });
        },
    });

    // Clean up object URL preview when changed or unmounted
    useEffect(() => {
        return () => {
            if (thumbnailPreview) {
                URL.revokeObjectURL(thumbnailPreview);
            }
        };
    }, [thumbnailPreview]);

    // Reset edit state when modal closes or media changes
    useEffect(() => {
        if (!isOpen) {
            setIsEditing(false);
            setThumbnailPreview(null);
            formik.resetForm();
        }
    }, [isOpen, media?._id]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                if (isEditing) {
                    handleCancelEdit();
                } else {
                    onClose();
                }
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, isEditing, onClose]);

    if (!isOpen || !media) return null;

    const handleStartEdit = () => {
        formik.resetForm({
            values: {
                mediaName: media.mediaName ?? "",
                aboutMediaInfo: media.aboutMediaInfo ?? "",
                thumbnailFile: null,
            },
        });
        setThumbnailPreview(null);
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        if (thumbnailPreview) {
            URL.revokeObjectURL(thumbnailPreview);
        }
        setThumbnailPreview(null);
        setIsEditing(false);
        formik.resetForm();
    };

    const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.currentTarget.files?.[0] ?? null;
        if (thumbnailPreview) {
            URL.revokeObjectURL(thumbnailPreview);
        }

        if (file) {
            setThumbnailPreview(URL.createObjectURL(file));
        } else {
            setThumbnailPreview(null);
        }

        formik.setFieldValue("thumbnailFile", file);
        formik.setFieldTouched("thumbnailFile", true, false);
    };

    const isVideo = media.mediaType === "video";
    const statusKey = (media.fileStatus || "").toUpperCase();
    const statusBadge = STATUS_STYLES[statusKey] ?? {
        bg: "bg-container",
        text: "text-text_label",
    };

    const activeThumbnailSrc =
        thumbnailPreview || media.thumbnailUrl || "/thumbnail.png";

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

    const isBusy = isDeleting || isUpdating;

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
                            {isEditing ? "Edit Media" : "Media Details"}
                        </h2>
                    </div>

                    <div className="flex items-center gap-2">
                        {!isEditing && (
                            <button
                                type="button"
                                onClick={handleStartEdit}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-container hover:bg-dark_blue border border-custom_blue/30 text-xs sm:text-sm font-medium text-text_primary transition-colors cursor-pointer"
                            >
                                <Pencil size={14} className="text-custom_blue" />
                                <span>Edit</span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close modal"
                            className="p-1.5 rounded-lg text-text_label hover:text-text_primary hover:bg-container transition-colors cursor-pointer"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Scrollable Body */}
                <form
                    id="edit-media-form"
                    onSubmit={formik.handleSubmit}
                    className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-5"
                >
                    {(isUpdateError || isDeleteError) && (
                        <div className="p-3 rounded-xl bg-error/15 border border-error/40 text-xs sm:text-sm text-error">
                            {(updateError as Error)?.message ||
                                (deleteError as Error)?.message ||
                                "Something went wrong. Please try again."}
                        </div>
                    )}

                    {/* Preview Banner + Title / Edit Fields */}
                    <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-dark_blue/75 border border-custom_purple/25">
                        <div className="flex flex-col gap-2 shrink-0">
                            <div className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-page_bg border border-container">
                                <img
                                    src={activeThumbnailSrc}
                                    alt={formik.values.mediaName || media.mediaName}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {isEditing && (
                                <div className="space-y-1">
                                    <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface_1 hover:bg-container border border-custom_purple/40 text-xs font-medium text-text_primary cursor-pointer transition-colors">
                                        <Upload size={13} className="text-custom_purple" />
                                        <span>
                                            {formik.values.thumbnailFile
                                                ? "Change Thumbnail"
                                                : "Upload Thumbnail"}
                                        </span>
                                        <input
                                            type="file"
                                            name="thumbnailFile"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleThumbnailChange}
                                            className="sr-only"
                                        />
                                    </label>
                                    {formik.values.thumbnailFile && (
                                        <p className="text-[11px] text-text_label truncate max-w-44">
                                            {formik.values.thumbnailFile.name}
                                        </p>
                                    )}
                                    {formik.touched.thumbnailFile &&
                                        formik.errors.thumbnailFile && (
                                            <p className="text-[11px] text-error max-w-44">
                                                {formik.errors.thumbnailFile}
                                            </p>
                                        )}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col justify-between gap-3 min-w-0 flex-1">
                            <div className="space-y-2 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${
                                            isVideo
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

                                {isEditing ? (
                                    <div className="space-y-1">
                                        <label
                                            htmlFor="mediaName"
                                            className="block text-xs font-medium text-text_label"
                                        >
                                            Media Name
                                        </label>
                                        <input
                                            id="mediaName"
                                            name="mediaName"
                                            type="text"
                                            value={formik.values.mediaName}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            placeholder="Enter media name"
                                            className="w-full px-3 py-2 rounded-xl bg-surface_1 border border-container focus:border-custom_blue focus:outline-none text-sm text-text_primary"
                                        />
                                        {formik.touched.mediaName && formik.errors.mediaName && (
                                            <p className="text-xs text-error">
                                                {formik.errors.mediaName}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <h3
                                        title={media.mediaName}
                                        className="text-lg sm:text-xl font-bold text-text_primary break-words"
                                    >
                                        {media.mediaName}
                                    </h3>
                                )}
                            </div>

                            {media.artist?.artistName && (
                                <div className="flex items-center gap-2 text-xs sm:text-sm text-text_label min-w-0">
                                    <User size={14} className="text-custom_purple shrink-0" />
                                    <span className="truncate">
                                        {media.artist.artistName}
                                        {media.artist.artistUserID
                                            ? ` (@${media.artist.artistUserID})`
                                            : ""}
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

                        {isEditing ? (
                            <div className="pt-3 border-t border-container space-y-1.5">
                                <label
                                    htmlFor="aboutMediaInfo"
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-text_label"
                                >
                                    <Film size={13} className="text-custom_blue" />
                                    <span>About Media</span>
                                </label>
                                <textarea
                                    id="aboutMediaInfo"
                                    name="aboutMediaInfo"
                                    rows={3}
                                    value={formik.values.aboutMediaInfo}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    placeholder="Add a description or notes about this media..."
                                    className="w-full px-3 py-2 rounded-xl bg-surface_1 border border-container focus:border-custom_blue focus:outline-none text-xs sm:text-sm text-text_primary leading-relaxed resize-y"
                                />
                            </div>
                        ) : (
                            media.aboutMediaInfo && (
                                <div className="pt-3 border-t border-container space-y-1.5">
                                    <div className="flex items-center gap-1.5 text-xs font-medium text-text_label">
                                        <Film size={13} className="text-custom_blue" />
                                        <span>About</span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-text_label leading-relaxed">
                                        {media.aboutMediaInfo}
                                    </p>
                                </div>
                            )
                        )}
                    </div>
                </form>

                {/* Footer */}
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 px-4 py-3.5 sm:px-6 border-t border-container bg-page_bg/40 shrink-0">
                    {isEditing ? (
                        <>
                            <button
                                type="button"
                                disabled={isUpdating}
                                onClick={handleCancelEdit}
                                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-container hover:bg-dark_blue text-text_primary text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                form="edit-media-form"
                                disabled={isUpdating}
                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-custom_blue to-custom_purple hover:opacity-95 text-text_primary text-sm font-semibold transition-opacity cursor-pointer disabled:opacity-50"
                            >
                                <Save size={16} />
                                <span>{isUpdating ? "Saving..." : "Save Changes"}</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                disabled={isBusy}
                                type="button"
                                onClick={() => deleteMedia(media._id)}
                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-error/15 hover:bg-error/25 text-error border border-error/35 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                            >
                                <Trash2 size={16} />
                                <span>{isDeleting ? "Deleting Media" : "Delete Media"}</span>
                            </button>

                            <button
                                type="button"
                                onClick={onClose}
                                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-container hover:bg-dark_blue text-text_primary text-sm font-medium transition-colors cursor-pointer"
                            >
                                Close
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MediaDetailsModal;