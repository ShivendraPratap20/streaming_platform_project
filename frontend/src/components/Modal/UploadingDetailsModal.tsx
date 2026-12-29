import React, { useEffect, useState } from "react";
import { VideoIcon } from "lucide-react";
import type { Upload } from "../../context/MediaUploadContext";
import { fileSizeFormat, statusConfig } from "../../utils";
export interface UploadQueueModalProps {
    isOpen: boolean;
    onClose: () => void;
    items: Upload[];
}

type FilterTab = "all" | "active" | "completed" | "failed";

const UploadQueueModal = ({
    isOpen,
    onClose,
    items,
}: UploadQueueModalProps): React.JSX.Element | null => {
    const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const filteredItems = items.filter((item) => {
        const status = item.status ?? "uploading";
        if (activeFilter === "active") {
            return status === "UPLOADING";
        }
        if (activeFilter === "completed") {
            return status === "COMPLETED";
        }
        if (activeFilter === "failed") {
            return status === "FAILED";
        }
        return true;
    });

    const activeCount = items.filter(
        (i) => i.status === "UPLOADING"
    ).length;
    const completedCount = items.filter(
        (i) => i.status === "COMPLETED"
    ).length;
    const failedCount = items.filter((i) => i.status === "FAILED").length;

    const filterTabs: { id: FilterTab; label: string; count: number }[] = [
        { id: "all", label: "All", count: items.length },
        { id: "active", label: "Active", count: activeCount },
        { id: "completed", label: "Completed", count: completedCount },
        { id: "failed", label: "Failed", count: failedCount },
    ];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-page_bg/80 backdrop-blur-sm p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-queue-modal-title"
        >
            <div
                className="bg-surface_1 border border-dark_blue rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-dark_blue bg-container/60">
                    <div>
                        <h2
                            id="upload-queue-modal-title"
                            className="text-lg font-semibold text-text_primary"
                        >
                            Upload Queue
                        </h2>
                        <p className="text-xs text-text_label mt-0.5">
                            {items.length} file{items.length !== 1 ? "s" : ""} total
                            {activeCount > 0 ? ` • ${activeCount} in progress` : ""}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="p-2 rounded-lg text-text_label hover:text-text_primary hover:bg-dark_blue/60 transition-colors cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-2 px-5 py-3 border-b border-dark_blue overflow-x-auto">
                    {filterTabs.map((tab) => {
                        const isSelected = activeFilter === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveFilter(tab.id)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                                    isSelected
                                        ? "bg-gradient-to-r from-custom_blue to-custom_purple text-text_primary"
                                        : "bg-container text-text_label hover:text-text_primary hover:bg-dark_blue/60"
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                                        isSelected ? "bg-page_bg/30 text-text_primary" : "bg-surface_1 text-text_label"
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Scrollable File List */}
                <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
                    {filteredItems.length === 0 ? (
                        <div className="py-12 text-center text-sm text-text_label">
                            No files in this category.
                        </div>
                    ) : (
                        filteredItems.map((item) => {
                            const clampedProgress = Math.min(100, Math.max(0, Math.round(item.progress)));
                            const { label, badgeClass, barClass } = statusConfig[item.status ?? "UPLOADING"];

                            return (
                                <div
                                    key={item.id}
                                    className="bg-container border border-dark_blue rounded-xl p-3.5 flex items-center gap-3.5 hover:border-custom_blue/40 transition-colors"
                                >
                                    {/* Thumbnail */}
                                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-page_bg border border-dark_blue flex items-center justify-center">
                                       <VideoIcon className="w-4 h-4 text-text_label" />
                                    </div>

                                    {/* Details + Progress */}
                                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p
                                                    className="text-sm font-medium text-text_primary truncate"
                                                    title={item.file.name}
                                                >
                                                    {item.file.name}
                                                </p>
                                                <span className="text-xs text-text_label">
                                                    {`${fileSizeFormat(item.file.size).value} ${fileSizeFormat(item.file.size).unit}`}
                                                </span>
                                            </div>
                                            <span
                                                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full shrink-0 ${badgeClass}`}
                                            >
                                                {label}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 h-2 bg-page_bg rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-300 ease-out ${barClass}`}
                                                    style={{ width: `${clampedProgress}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-semibold text-text_primary tabular-nums shrink-0 w-9 text-right">
                                                {clampedProgress}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end px-5 py-3 border-t border-dark_blue bg-container/40">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-1.5 rounded-lg text-sm font-medium bg-dark_blue text-text_primary hover:bg-custom_blue/30 transition-colors cursor-pointer"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UploadQueueModal;