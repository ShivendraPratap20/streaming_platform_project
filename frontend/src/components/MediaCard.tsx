import React from "react";
import { type MediaDataType } from "../utils/interfaces";
import { useNavigate } from "react-router";
import { Video, Music, Play } from "lucide-react";
import { mediaDurationFormat } from "../utils";

const MediaCard = (Media: MediaDataType): React.JSX.Element => {
    const {
        _id,
        mediaDetails: { duration },
        mediaName,
        mediaType,
        artist: { artistUserID },
    } = Media;

    const navigate = useNavigate();
    const formattedDuration: string = mediaDurationFormat(duration);
    const isVideo = mediaType === "video";

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={() => {
                navigate(`/player/${_id}`, {
                    state: { Media },
                });
            }}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(`/player/${_id}`, {
                        state: { Media },
                    });
                }
            }}
            className="group w-full max-w-[165px] sm:max-w-[215px] lg:max-w-[240px] flex flex-col rounded-xl sm:rounded-2xl overflow-hidden bg-surface_1 border border-container hover:border-custom_purple/50 hover:bg-container/80 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg hover:shadow-black/30 select-none"
        >
            {/* Thumbnail Container */}
            <div className="relative aspect-video w-full overflow-hidden bg-page_bg">
                <img
                    src="/thumbnail.png"
                    alt={mediaName}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Subtle Hover Play Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors duration-200 flex items-center justify-center">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-dark_blue/90 border border-custom_blue/40 text-text_primary flex items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 shadow-md">
                        <Play size={18} className="fill-current ml-0.5 text-custom_blue" />
                    </div>
                </div>

                {/* Duration Pill */}
                <span className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 bg-page_bg/85 backdrop-blur-xs border border-container/80 text-text_primary text-[10px] sm:text-xs font-medium px-1.5 py-0.5 rounded-md tabular-nums">
                    {formattedDuration}
                </span>
            </div>

            {/* Card Body */}
            <div className="p-2.5 sm:p-3.5 flex flex-col gap-1.5 flex-1 justify-between min-w-0">
                <div className="space-y-0.5 min-w-0">
                    <h3
                        title={mediaName}
                        className="text-xs sm:text-sm font-semibold text-text_primary group-hover:text-custom_blue transition-colors truncate"
                    >
                        {mediaName}
                    </h3>
                    <p
                        title={artistUserID}
                        className="text-[11px] sm:text-xs text-text_label truncate"
                    >
                        {artistUserID}
                    </p>
                </div>

                {/* Media Type Pill */}
                <div className="pt-1 flex items-center justify-between gap-2">
                    <span
                        className={`inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                            isVideo
                                ? "bg-dark_blue text-custom_blue border border-custom_blue/25"
                                : "bg-surface_2 text-custom_pink border border-custom_pink/25"
                        }`}
                    >
                        {isVideo ? <Video size={13} /> : <Music size={13} />}
                        {mediaType}
                    </span>
                </div>
            </div>
        </article>
    );
};

export default MediaCard;