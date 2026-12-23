import React, { useEffect } from "react";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { Pencil, Video, Music, X, Play, ListMusic, AlertCircle } from "lucide-react";
import { formatTime } from "../../utils";
import api from "../../api/axios";

const PlaylistItemCard = ({
    itemData,
    onSelect,
}: {
    itemData: any;
    onSelect?: (item: any) => void;
}) => {
    const { _id, mediaName, artistName, mediaDetails, mediaType }: any = itemData;
    const isVideo = mediaType === "video";

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => onSelect?.(itemData)}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect?.(itemData);
                }
            }}
            className="group flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-xl bg-page_bg/60 hover:bg-container border border-transparent hover:border-custom_purple/35 transition-all duration-200 cursor-pointer select-none"
        >
            <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="relative w-16 h-11 sm:w-20 sm:h-12 rounded-lg overflow-hidden bg-surface_1 shrink-0 border border-container/60">
                    <img
                        src="/thumbnail.png"
                        alt={mediaName}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 flex items-center justify-center transition-colors">
                        <Play
                            size={14}
                            className="text-custom_blue fill-current opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                    </div>
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm sm:text-base font-semibold text-text_primary group-hover:text-custom_blue transition-colors truncate">
                        {mediaName}
                    </p>
                    <p className="text-xs sm:text-sm text-text_label truncate">
                        {artistName || "Unknown Artist"}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                <span
                    className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${
                        isVideo
                            ? "bg-dark_blue text-custom_blue border border-custom_blue/25"
                            : "bg-surface_2 text-custom_pink border border-custom_pink/25"
                    }`}
                >
                    {isVideo ? <Video size={13} /> : <Music size={13} />}
                    <span>{mediaType}</span>
                </span>

                <span className="inline-flex sm:hidden items-center justify-center w-7 h-7 rounded-lg bg-surface_1 border border-container">
                    {isVideo ? (
                        <Video size={14} className="text-custom_blue" />
                    ) : (
                        <Music size={14} className="text-custom_pink" />
                    )}
                </span>

                <span className="text-xs sm:text-sm text-text_label tabular-nums min-w-[40px] text-right">
                    {mediaDetails?.duration != null ? formatTime(mediaDetails.duration) : "--:--"}
                </span>
            </div>
        </div>
    );
};

const PlaylistModal = ({
    isOpen,
    onClose,
    data,
}: {
    isOpen: boolean;
    onClose: () => void;
    data: any;
}): React.JSX.Element | null => {

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    const { isLoading, isError, data: playlistItemArray }: UseQueryResult = useQuery({
        queryKey: ["playlistItemArray", data?.playlistName],
        enabled: isOpen && Boolean(data?.playlistName),
        queryFn: async () => {
            const response = await api.get(`/user/myPlaylistItems/${data.playlistName}`);
            return response;
        },
    });

    if (!isOpen || !data) return null;

    const items = Array.isArray(playlistItemArray) ? playlistItemArray : [];

    const handleItemSelect = (item: any) => {
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-2xl max-h-[90vh] sm:max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-surface_1 border border-container text-text_primary shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 border-b border-container bg-page_bg/40 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                        <ListMusic size={18} className="text-custom_purple shrink-0" />
                        <span className="text-xs sm:text-sm font-medium text-text_label uppercase tracking-wider truncate">
                            Playlist Details
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close playlist modal"
                        className="p-1.5 rounded-lg text-text_label hover:text-text_primary hover:bg-container transition-colors cursor-pointer"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-5 sm:space-y-6">
                    <section className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 p-4 rounded-2xl bg-dark_blue/70 border border-custom_purple/25">
                        <div className="w-32 h-24 sm:w-36 sm:h-24 rounded-xl overflow-hidden bg-page_bg border border-container shrink-0 shadow-md">
                            <img
                                src="/thumbnail.png"
                                alt={data.playlistName}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2 min-w-0 flex-1">
                            <div className="flex items-center gap-2 max-w-full">
                                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-text_primary truncate">
                                    {data.playlistName}
                                </h2>
                                <button
                                    type="button"
                                    aria-label="Rename playlist"
                                    className="p-1.5 rounded-lg text-text_label hover:text-custom_blue hover:bg-container/80 transition-colors cursor-pointer shrink-0"
                                >
                                    <Pencil size={16} />
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-text_label">
                                <span className="px-2.5 py-0.5 rounded-full bg-surface_1 border border-container font-medium text-text_primary">
                                    {items.length} {items.length === 1 ? "track" : "tracks"}
                                </span>
                                {data.totalDuration != null && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-surface_1 border border-container">
                                        {formatTime(data.totalDuration)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm sm:text-base font-semibold text-text_primary">
                                Media Items
                            </h3>
                        </div>

                        {isLoading && (
                            <div className="space-y-2.5 py-2">
                                {[0, 1, 2].map((idx) => (
                                    <div
                                        key={idx}
                                        className="h-16 w-full rounded-xl bg-container/60 animate-pulse"
                                    />
                                ))}
                            </div>
                        )}

                        {!isLoading && isError && (
                            <div className="flex items-center justify-center gap-2.5 p-5 rounded-xl bg-error/15 border border-error/30 text-error text-sm">
                                <AlertCircle size={18} className="shrink-0" />
                                <span>Something went wrong while loading this playlist.</span>
                            </div>
                        )}

                        {!isLoading && !isError && items.length === 0 && (
                            <div className="p-8 rounded-xl bg-page_bg/50 border border-container text-center">
                                <p className="text-sm text-text_label">
                                    No media items found in this playlist.
                                </p>
                            </div>
                        )}

                        {!isLoading && !isError && items.length > 0 && (
                            <div className="flex flex-col gap-2">
                                {items.map((val: any, idx: number) => (
                                    <PlaylistItemCard
                                        key={val._id ?? `${val.mediaName}_${idx}`}
                                        itemData={val}
                                        onSelect={handleItemSelect}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default PlaylistModal;