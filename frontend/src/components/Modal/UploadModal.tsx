import React, { useEffect, useRef, useState } from "react";
import { Upload, X, FileVideo, FileAudio, WifiOff, CheckCircle2, AlertCircle, ImagePlus } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import api from "../../api/axios";
import { fileSizeFormat } from "../../utils";

const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024;

const UploadModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [progress, setProgress] = useState<number>(0);
    const abortControllerRef = useRef<AbortController | null>(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    const [thumbnail, setThumbnail] = useState<File | null>(null);
    const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
    const [thumbnailError, setThumbnailError] = useState("");

    const [about, setAbout] = useState("");
    const [aboutTouched, setAboutTouched] = useState(false);
    const isAboutEmpty = !about.trim();

    useEffect(() => {
        if (!thumbnail) {
            setThumbnailPreview(null);
            return;
        }
        const url = URL.createObjectURL(thumbnail);
        setThumbnailPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [thumbnail]);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    const { mutate, isPending, isSuccess, isError, error } = useMutation({
        mutationFn: async (uploadOptions: { file: File; thumbnail: File | null; about: string; signal: AbortSignal }) => {
            const formData = new FormData();
            formData.append("media", uploadOptions.file);
            formData.append(
                "mediaType",
                uploadOptions.file.type.startsWith("audio") ? "audio" : "video"
            );

            formData.append("aboutMediaInfo", uploadOptions.about);
            if (uploadOptions.thumbnail) {
                formData.append("thumbnail", uploadOptions.thumbnail);
            }

            const response = await api.post("/media/upload", formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percentage = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total
                        );
                        setProgress(percentage);
                    }
                },
                signal: uploadOptions.signal,
            });
            return response;
        },
        onSuccess: (data) => {
            console.log("Upload successful:", data);
        },
        onError: (error) => {
            console.error("Upload failed:", error);
        },
    });

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setProgress(0);
        }
    };

    const handleFileNameChange = (e: React.ChangeEvent<HTMLInputElement>, file: File) => {
        if (!file) return;
        const renamedFile = new File([file], e.target.value, { type: file.type });
        setSelectedFile(renamedFile);
    };

    const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const image = e.target.files?.[0];
        e.target.value = "";
        if (!image) return;

        if (!image.type.startsWith("image/")) {
            setThumbnailError("Choose an image file.");
            return;
        }
        if (image.size > MAX_THUMBNAIL_SIZE) {
            setThumbnailError("Image must be 5 MB or smaller.");
            return;
        }
        setThumbnailError("");
        setThumbnail(image);
    };

    const removeThumbnail = () => {
        setThumbnail(null);
        setThumbnailError("");
    };

    const handleUpload = () => {
        if (!selectedFile || isAboutEmpty) return;

        const controller = new AbortController();
        abortControllerRef.current = controller;
        mutate({ file: selectedFile, thumbnail, about: about.trim(), signal: controller.signal });
    };

    const handleCancel = () => {
        abortControllerRef.current?.abort();
        abortControllerRef.current = null;
        setProgress(0);
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg bg-surface_1 border border-container rounded-2xl shadow-2xl max-h-full overflow-y-auto text-text_primary"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className="flex items-center justify-between px-5 py-4 sm:px-6 border-b border-container bg-page_bg/40">
                    <h2 className="text-lg sm:text-xl font-semibold text-text_primary">
                        Upload Media
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-text_label hover:text-text_primary hover:bg-container transition-colors cursor-pointer"
                        aria-label="Close modal"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-5 sm:p-6 space-y-5">
                    {!isOnline && (
                        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-error/15 border border-error/30 text-error text-sm">
                            <WifiOff size={18} className="shrink-0" />
                            <span>No internet connection. Please check your network.</span>
                        </div>
                    )}

                    {selectedFile ? (
                        <div className="space-y-4 bg-page_bg/50 border border-container rounded-xl p-4">
                            {/* File Name Input */}
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="fileName"
                                    className="block text-xs sm:text-sm font-medium text-text_label"
                                >
                                    Media Name
                                </label>
                                <input
                                    id="fileName"
                                    type="text"
                                    value={selectedFile.name}
                                    onChange={(e) => handleFileNameChange(e, selectedFile)}
                                    disabled={isPending}
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-container border border-custom_purple/20 focus:border-custom_blue focus:outline-none text-sm sm:text-base text-text_primary transition-colors"
                                />
                            </div>

                            {/* About Media Info */}
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="aboutMedia"
                                    className="block text-xs sm:text-sm font-medium text-text_label"
                                >
                                    About media info <span className="text-error" aria-hidden="true">*</span>
                                </label>
                                <textarea
                                    id="aboutMedia"
                                    rows={3}
                                    maxLength={200}
                                    required
                                    value={about}
                                    onChange={(e) => setAbout(e.target.value)}
                                    onBlur={() => setAboutTouched(true)}
                                    disabled={isPending}
                                    placeholder="Tell viewers what this media is about"
                                    aria-invalid={aboutTouched && isAboutEmpty}
                                    className={`w-full resize-none px-3.5 py-2.5 rounded-lg bg-container border focus:outline-none text-sm sm:text-base text-text_primary transition-colors ${aboutTouched && isAboutEmpty
                                            ? "border-error"
                                            : "border-custom_purple/20 focus:border-custom_blue"
                                        }`}
                                />
                                <div className="flex justify-between gap-3 text-xs">
                                    <span className="text-error">
                                        {aboutTouched && isAboutEmpty ? "Add some info about your media." : ""}
                                    </span>
                                    <span className="text-text_label">{about.length}/200</span>
                                </div>
                            </div>

                            {/* Thumbnail Picker */}
                            <div className="space-y-1.5">
                                <p className="text-xs sm:text-sm font-medium text-text_label">
                                    Thumbnail (optional)
                                </p>
                                <label
                                    className={`relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-container bg-surface_1 transition-colors focus-within:border-custom_blue ${isPending ? "opacity-60 cursor-not-allowed" : "hover:border-custom_blue/60 cursor-pointer"
                                        }`}
                                >
                                    {thumbnailPreview ? (
                                        <img
                                            src={thumbnailPreview}
                                            alt="Thumbnail preview"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex flex-col items-center gap-2 p-3 text-center text-xs sm:text-sm text-text_label">
                                            <ImagePlus size={24} className="text-custom_blue" />
                                            Add a thumbnail image (16:9, up to 5 MB)
                                        </span>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleThumbnailChange}
                                        disabled={isPending}
                                        className="sr-only"
                                    />
                                </label>
                                {thumbnail && !isPending && (
                                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                                        <span className="truncate text-text_label">{thumbnail.name}</span>
                                        <button
                                            type="button"
                                            onClick={removeThumbnail}
                                            className="shrink-0 text-error hover:underline cursor-pointer"
                                        >
                                            Remove thumbnail
                                        </button>
                                    </div>
                                )}
                                {thumbnailError && (
                                    <p role="alert" className="text-xs sm:text-sm text-error">
                                        {thumbnailError}
                                    </p>
                                )}
                            </div>

                            {/* File Metadata */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <div className="bg-surface_1 border border-container rounded-lg p-3">
                                    <p className="text-xs text-text_label mb-0.5">Media Size</p>
                                    <p className="text-sm sm:text-base font-medium text-text_primary">
                                        {Object.values(fileSizeFormat(selectedFile.size)).join(" ")}
                                    </p>
                                </div>
                                <div className="bg-surface_1 border border-container rounded-lg p-3">
                                    <p className="text-xs text-text_label mb-0.5">Media Type</p>
                                    <div className="flex items-center gap-2 text-sm sm:text-base font-medium text-text_primary truncate">
                                        {selectedFile.type.startsWith("audio") ? (
                                            <FileAudio size={16} className="text-custom_pink shrink-0" />
                                        ) : (
                                            <FileVideo size={16} className="text-custom_blue shrink-0" />
                                        )}
                                        <span className="truncate">{selectedFile.type || "Unknown"}</span>
                                    </div>
                                </div>
                            </div>

                            {!isPending && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedFile(null);
                                        removeThumbnail();
                                        setAbout("");
                                        setAboutTouched(false);
                                    }}
                                    className="text-xs sm:text-sm text-custom_blue hover:underline cursor-pointer"
                                >
                                    Choose a different file
                                </button>
                            )}
                        </div>
                    ) : (
                        <label className="flex flex-col items-center justify-center gap-3 p-8 sm:p-10 border-2 border-dashed border-container hover:border-custom_blue/60 rounded-2xl bg-page_bg/40 hover:bg-dark_blue/30 transition-all cursor-pointer text-center">
                            <div className="p-3.5 rounded-full bg-dark_blue text-custom_blue">
                                <Upload size={28} />
                            </div>
                            <div className="space-y-1">
                                <p className="text-base sm:text-lg font-medium text-text_primary">
                                    Start uploading your next content!
                                </p>
                                <p className="text-xs sm:text-sm text-text_label">
                                    Click to browse video or audio files
                                </p>
                            </div>
                            <input
                                type="file"
                                accept="video/*,audio/*"
                                onChange={handleFileChange}
                                hidden
                            />
                        </label>
                    )}

                    {isPending ? (
                        <div className="space-y-3">
                            <div className="flex justify-between text-xs sm:text-sm text-text_label">
                                <span>Uploading...</span>
                                <span className="font-medium text-text_primary">{progress}%</span>
                            </div>
                            <div className="w-full h-3 bg-container rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-uploading-bg rounded-full transition-all duration-200"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="w-full py-2.5 px-4 rounded-xl bg-error/15 hover:bg-error/25 text-error border border-error/30 text-sm font-medium transition-colors cursor-pointer"
                            >
                                Cancel Upload
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={handleUpload}
                            disabled={!selectedFile || isAboutEmpty || !isOnline}
                            className={`w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 text-sm sm:text-base font-semibold transition-all ${selectedFile && !isAboutEmpty && isOnline
                                    ? "bg-custom_purple hover:bg-gradient_2 text-text_primary shadow-lg shadow-custom_purple/20 cursor-pointer"
                                    : "bg-container text-text_label/50 cursor-not-allowed"
                                }`}
                        >
                            <Upload size={20} />
                            <span>Upload Media</span>
                        </button>
                    )}

                    {/* Status Feedback */}
                    {isSuccess && (
                        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-uploaded-bg/15 border border-uploaded-bg/30 text-uploaded-bg text-sm">
                            <CheckCircle2 size={18} className="shrink-0" />
                            <span>File uploaded successfully!</span>
                        </div>
                    )}

                    {isError && (
                        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-error/15 border border-error/30 text-error text-sm">
                            <AlertCircle size={18} className="shrink-0" />
                            <span>Upload failed: {error.message}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UploadModal;