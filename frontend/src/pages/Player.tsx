import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { MonitorPlay, Music, Plus, Heart, Calendar, Clock, ArrowLeft } from "lucide-react";
import { type MediaDataType } from "../utils/interfaces";
import { mediaDurationFormat } from "../utils";
import VideoPlayer from "../components/PlayerComponent/VideoPlayer";
import AudioPlayer from "../components/PlayerComponent/AudioPlayer";
import Button from "../components/Button";

export default function PlayerPage(): React.JSX.Element {
    const location = useLocation();
    const state = location.state as { Media?: MediaDataType } | null;
    const navigate = useNavigate();

    const playerWrapperRef = useRef<HTMLDivElement>(null);
    const [isFullScreen, setIsFullScreen] = useState(false);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullScreen(document.fullscreenElement === playerWrapperRef.current);
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

    if (!state?.Media) {
        return (
            <div className="min-h-[60vh] bg-page_bg flex flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-base sm:text-lg text-text_label">
                    No media selected or loading player...
                </p>
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-dark_blue hover:bg-custom_blue/20 text-custom_blue border border-custom_blue/30 text-sm font-medium transition-colors cursor-pointer"
                >
                    <ArrowLeft size={16} />
                    <span>Go Back</span>
                </button>
            </div>
        );
    }

    const {
        _id,
        mediaName,
        mediaType,
        hlsURL,
        createdAt,
        mediaDetails: { duration },
        artist: { artistName, artistObjectID, artistUserID },
        aboutMediaInfo,
    } = state.Media;

    const isVideo = mediaType === "video";
    const formattedDuration = mediaDurationFormat(duration);
    const releaseYear = new Date(createdAt).getFullYear();

    const handleFullScreen = async () => {
        const element = playerWrapperRef.current;
        if (!element) return;

        try {
            if (!document.fullscreenElement) {
                await element.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("Fullscreen error:", error);
        }
    };

    const handleArtistClick = () => {
        navigate(`/artist/${artistName}`, {
            state: {
                artistObjectID,
                artistName,
                artistUserID,
            },
        });
    };

    return (
        <div className="min-h-screen bg-page_bg text-text_primary pb-24 lg:pb-8">
            <div className="max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">

                <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-5">

                    <div
                        ref={playerWrapperRef}
                        className="w-full rounded-2xl overflow-hidden bg-surface_1 border border-container shadow-xl shadow-black/40"
                    >
                        {isVideo ? (
                            <VideoPlayer
                                src={hlsURL ? `${hlsURL}/master.m3u8` : ""}
                                handleFullScreen={handleFullScreen}
                                isFullScreen={isFullScreen}
                            />
                        ) : (
                            <AudioPlayer
                                src={hlsURL ? `${hlsURL}/master.m3u8` : ""}
                                handleFullScreen={handleFullScreen}
                                isFullScreen={isFullScreen}
                            />
                        )}
                    </div>

                    <section className="bg-surface_1 border border-container rounded-2xl p-4 sm:p-6 flex flex-col gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                            <div className="space-y-2.5 min-w-0">
                                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-text_primary break-words">
                                    {mediaName}
                                </h1>

                                <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-text_label">
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium capitalize ${
                                            isVideo
                                                ? "bg-dark_blue text-custom_blue border border-custom_blue/30"
                                                : "bg-surface_2 text-custom_pink border border-custom_pink/30"
                                        }`}
                                    >
                                        {isVideo ? <MonitorPlay size={15} /> : <Music size={15} />}
                                        {mediaType}
                                    </span>

                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-page_bg/70 border border-container">
                                        <Calendar size={14} className="text-custom_purple" />
                                        {releaseYear}
                                    </span>

                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-page_bg/70 border border-container tabular-nums">
                                        <Clock size={14} className="text-custom_purple" />
                                        {formattedDuration}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
                                <Button icon={Plus} Title="Add to Playlist" mediaID={_id} buttonTag="FavBtn" />
                                <Button icon={Heart} Title="Add to Favorite" mediaID={_id} buttonTag="PlyLstBtn" />
                            </div>
                        </div>

                        {aboutMediaInfo && (
                            <div className="pt-3 border-t border-container">
                                <p className="text-sm sm:text-base leading-relaxed text-text_label">
                                    {aboutMediaInfo}
                                </p>
                            </div>
                        )}
                    </section>

                    <section className="bg-dark_blue/80 border border-custom_purple/25 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-4">
                        <img
                            src="/profile.png"
                            alt={`${artistName}'s profile`}
                            onClick={handleArtistClick}
                            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover ring-2 ring-custom_purple/50 hover:ring-custom_blue transition-all cursor-pointer shrink-0 bg-surface_1"
                        />

                        <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                            <div
                                onClick={handleArtistClick}
                                className="group w-fit cursor-pointer"
                            >
                                <h2 className="text-lg sm:text-xl font-semibold text-text_primary group-hover:text-custom_blue transition-colors truncate">
                                    {artistName}
                                </h2>
                                <p className="text-xs sm:text-sm text-custom_purple font-medium">
                                    @{artistUserID} · Creator
                                </p>
                            </div>

                            <p className="text-xs sm:text-sm leading-relaxed text-text_label">
                                Explore more releases, audio tracks, and video streams from{" "}
                                <span className="text-text_primary font-medium">{artistName}</span>.
                            </p>
                        </div>
                    </section>
                </div>

                <aside className="lg:col-span-4 xl:col-span-3 bg-surface_1 border border-container rounded-2xl p-4 sm:p-5">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-base sm:text-lg font-semibold text-text_primary">
                            Up Next
                        </h2>
                        <span className="text-xs text-text_label bg-container px-2.5 py-0.5 rounded-full">
                            Queue
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-text_label leading-relaxed">
                        Connect your recommended or playlist items here so viewers can jump straight into the next track or video.
                    </p>
                </aside>
            </div>
        </div>
    );
}