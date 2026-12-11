
import React from "react";
import { type MediaCardContainerData } from "../utils/interfaces";
import MediaCard from "./MediaCard";


const MediaCardContainer = ({
    title,
    mediaCardData
}: MediaCardContainerData): React.JSX.Element => {
    if (!mediaCardData || mediaCardData.length === 0) {
        return (
            <section className="w-full flex flex-col gap-3">
                <h2 className="text-lg sm:text-xl font-semibold text-text_primary">
                    {title}
                </h2>
                <p className="text-sm text-text_secondary">
                    No media available.
                </p>
            </section>
        );
    }
    return (
        <section className="w-full flex flex-col gap-3">

            <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-custom_blue to-custom_purple shrink-0" />
                <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-text_primary truncate">
                    {title}
                </h2>
                <span className="hidden sm:inline-flex items-center text-xs font-medium text-text_label bg-surface_1 border border-container px-2.5 py-0.5 rounded-full shrink-0">
                    {mediaCardData.length}
                </span>
            </div>

            {/* Horizontal Media List */}
            <div
                className="
          flex
          gap-3 sm:gap-4
          overflow-x-auto
          overflow-y-hidden
          scroll-smooth
          pb-2
          scrollbar-hide
        "
            >
                {mediaCardData.map((item) => (
                    <div key={item._id} className="shrink-0">
                        <MediaCard {...item} />
                    </div>
                ))}
            </div>

        </section>
    );
};

export default MediaCardContainer;
