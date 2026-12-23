import React, { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ListMusic, Play, Clock } from "lucide-react";
import { type PlaylistCardData } from "../utils/interfaces";
import { mediaDurationFormat } from "../utils";
import api from "../api/axios";
import { useModalContext } from "../context/ModalContext";

const PlaylistCard = (playlist: PlaylistCardData): React.JSX.Element => {
    const { _id, playlistName, playlistItems, totalDuration } = playlist;
    const {
        openModal,
        setModalData,
    }: {
        openModal: (param: string) => void;
        setModalData: (data: { playlistName: string; playlistItems: PlaylistCardData["playlistItems"]; _id?: string }) => void;
    } = useModalContext();

    const formattedDuration: string = mediaDurationFormat(totalDuration);
    const itemCount = playlistItems?.length ?? 0;

    const handleOpenPlaylist = () => {
        setModalData({ _id, playlistName, playlistItems });
        openModal("playlist");
    };

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={handleOpenPlaylist}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenPlaylist();
                }
            }}
            className="group w-full max-w-[165px] sm:max-w-[215px] lg:max-w-[240px] flex flex-col rounded-xl sm:rounded-2xl overflow-hidden bg-surface_1 border border-container hover:border-custom_purple/50 hover:bg-container/80 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg hover:shadow-black/30 select-none"
        >
            <div className="relative aspect-video w-full overflow-hidden bg-page_bg">
                <img
                    src="/thumbnail.png"
                    alt={playlistName}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors duration-200 flex items-center justify-center">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-dark_blue/90 border border-custom_purple/40 text-text_primary flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 shadow-md">
                        <Play size={18} className="fill-current ml-0.5 text-custom_purple" />
                    </div>
                </div>

                <span className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 bg-page_bg/85 backdrop-blur-xs border border-container/80 text-text_primary text-[10px] sm:text-xs font-medium px-1.5 py-0.5 rounded-md tabular-nums">
                    {formattedDuration}
                </span>
            </div>

            <div className="p-2.5 sm:p-3.5 flex flex-col gap-2 flex-1 justify-between min-w-0">
                <h3
                    title={playlistName}
                    className="text-xs sm:text-sm font-semibold text-text_primary group-hover:text-custom_purple transition-colors truncate"
                >
                    {playlistName}
                </h3>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-full bg-surface_2 text-custom_pink border border-custom_pink/25">
                        <ListMusic size={12} className="shrink-0" />
                        <span>{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs text-text_label tabular-nums truncate">
                        <Clock size={12} className="shrink-0 text-custom_blue" />
                        <span className="truncate">{formattedDuration}</span>
                    </span>
                </div>
            </div>
        </article>
    );
};

const PlaylistCardContainer = (): React.JSX.Element => {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
    const [canScrollRight, setCanScrollRight] = useState<boolean>(false);

    const { isLoading, isError, data } = useQuery<PlaylistCardData[]>({
        queryKey: ["myPlaylist"],
        queryFn: async (): Promise<PlaylistCardData[]> => {
            const response: PlaylistCardData[] = await api.get("/user/myPlaylist");
            return response;
        },
    });

    const updateScrollButtons = useCallback(() => {
        const el = scrollContainerRef.current;
        if (!el) return;

        const { scrollLeft, scrollWidth, clientWidth } = el;
        setCanScrollLeft(scrollLeft > 4);
        setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    }, []);

    useEffect(() => {
        updateScrollButtons();
        window.addEventListener("resize", updateScrollButtons);
        return () => window.removeEventListener("resize", updateScrollButtons);
    }, [updateScrollButtons, data]);

    const handleScroll = (direction: "left" | "right") => {
        const el = scrollContainerRef.current;
        if (!el) return;

        const scrollAmount = Math.max(el.clientWidth * 0.75, 240);
        el.scrollBy({
            left: direction === "left" ? -scrollAmount : scrollAmount,
            behavior: "smooth",
        });
    };

    if (isLoading) {
        return (
            <section className="w-full flex flex-col gap-3 sm:gap-4">
                <div className="flex items-center gap-2.5">
                    <span className="h-5 w-1 rounded-full bg-gradient-to-b from-custom_purple to-custom_pink" />
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-text_primary">
                        My Playlist
                    </h2>
                </div>
                <div className="flex gap-3 sm:gap-4 overflow-hidden pb-2">
                    {[0, 1, 2, 3].map((skeleton) => (
                        <div
                            key={skeleton}
                            className="w-[165px] sm:w-[215px] lg:w-[240px] shrink-0 rounded-2xl bg-surface_1 border border-container overflow-hidden animate-pulse"
                        >
                            <div className="aspect-video w-full bg-container" />
                            <div className="p-3 space-y-2">
                                <div className="h-4 w-3/4 rounded bg-container" />
                                <div className="h-3 w-1/2 rounded bg-container/70" />
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    if (isError) {
        return (
            <section className="w-full flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="h-5 w-1 rounded-full bg-gradient-to-b from-custom_purple to-custom_pink" />
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-text_primary">
                        My Playlist
                    </h2>
                </div>
                <div className="w-full rounded-2xl bg-error/10 border border-error/30 px-4 py-6 text-center">
                    <p className="text-sm text-error">Unable to load your playlists right now.</p>
                </div>
            </section>
        );
    }

    if (!data || data.length === 0) {
        return (
            <section className="w-full flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="h-5 w-1 rounded-full bg-gradient-to-b from-custom_purple to-custom_pink" />
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-text_primary">
                        My Playlist
                    </h2>
                </div>
                <div className="w-full rounded-2xl bg-surface_1 border border-container px-4 py-8 text-center">
                    <p className="text-sm text-text_label">No playlists available yet.</p>
                </div>
            </section>
        );
    }

    return (
        <section
            aria-label="My Playlist"
            className="group/carousel relative w-full flex flex-col gap-3 sm:gap-4 mb-20"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-5 w-1 rounded-full bg-gradient-to-b from-custom_purple to-custom_pink shrink-0" />
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-text_primary truncate">
                        My Playlist
                    </h2>
                    <span className="hidden sm:inline-flex items-center text-xs font-medium text-text_label bg-surface_1 border border-container px-2.5 py-0.5 rounded-full shrink-0">
                        {data.length}
                    </span>
                </div>

                <div className="hidden md:flex items-center gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={() => handleScroll("left")}
                        disabled={!canScrollLeft}
                        aria-label="Scroll playlists left"
                        className={`p-2 rounded-xl border transition-all duration-200 ${
                            canScrollLeft
                                ? "bg-surface_1 hover:bg-dark_blue text-text_primary hover:text-custom_purple border-container hover:border-custom_purple/40 cursor-pointer"
                                : "bg-surface_1/50 text-text_label/30 border-container/50 cursor-not-allowed"
                        }`}
                    >
                        <ChevronLeft size={18} />
                    </button>
                    <button
                        type="button"
                        onClick={() => handleScroll("right")}
                        disabled={!canScrollRight}
                        aria-label="Scroll playlists right"
                        className={`p-2 rounded-xl border transition-all duration-200 ${
                            canScrollRight
                                ? "bg-surface_1 hover:bg-dark_blue text-text_primary hover:text-custom_purple border-container hover:border-custom_purple/40 cursor-pointer"
                                : "bg-surface_1/50 text-text_label/30 border-container/50 cursor-not-allowed"
                        }`}
                    >
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>

            <div className="relative w-full">
                {canScrollLeft && (
                    <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-10 z-10 bg-gradient-to-r from-page_bg to-transparent" />
                )}
                {canScrollRight && (
                    <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-12 z-10 bg-gradient-to-l from-page_bg to-transparent" />
                )}

                <div
                    ref={scrollContainerRef}
                    onScroll={updateScrollButtons}
                    className="flex flex-row items-stretch gap-3 sm:gap-4 lg:gap-5 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory pb-2 scrollbar-hide"
                >
                    {data.map((item) => (
                        <div
                            key={item._id}
                            className="shrink-0 snap-start first:pl-0.5 last:pr-0.5"
                        >
                            <PlaylistCard {...item} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default PlaylistCardContainer;