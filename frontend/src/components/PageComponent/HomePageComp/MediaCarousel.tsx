import React, { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type MediaCardContainerData } from "../../../utils/interfaces";
import MediaCard from "../../MediaCard";


const MediaCarousel = ({
    title,
    mediaCardData
}: MediaCardContainerData): React.JSX.Element => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateScrollState = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;

        const { scrollLeft, scrollWidth, clientWidth } = el;
        setCanScrollLeft(scrollLeft > 4);
        setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    }, []);

    useEffect(() => {
        updateScrollState();
        window.addEventListener("resize", updateScrollState);
        return () => window.removeEventListener("resize", updateScrollState);
    }, [mediaCardData, updateScrollState]);

    const scroll = (direction: "left" | "right") => {
        const el = scrollRef.current;
        if (!el) return;

        const scrollAmount = el.clientWidth * 0.75;
        el.scrollBy({
            left: direction === "left" ? -scrollAmount : scrollAmount,
            behavior: "smooth",
        });
    };

    if (!mediaCardData.length) return <></>;

    return (
        <section className="w-full space-y-3">
            {title && (
                <h2 className="text-base sm:text-lg font-semibold text-text_primary px-1">
                    {title}
                </h2>
            )}

            <div className="relative group/carousel">

                <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-page_bg via-page_bg/75 to-transparent backdrop-blur-[2px] transition-opacity duration-300 ${canScrollLeft ? "opacity-100" : "opacity-0"
                        }`}
                />


                <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-gradient-to-l from-page_bg via-page_bg/75 to-transparent backdrop-blur-[2px] transition-opacity duration-300 ${canScrollRight ? "opacity-100" : "opacity-0"
                        }`}
                />

                {canScrollLeft && (
                    <button
                        type="button"
                        aria-label="Scroll left"
                        onClick={() => scroll("left")}
                        className="hidden sm:flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-surface_1/90 border border-container text-text_primary hover:border-custom_blue/50 hover:text-custom_blue shadow-lg backdrop-blur-sm opacity-0 group-hover/carousel:opacity-100 transition-all duration-200 cursor-pointer"
                    >
                        <ChevronLeft size={20} />
                    </button>
                )}

                {canScrollRight && (
                    <button
                        type="button"
                        aria-label="Scroll right"
                        onClick={() => scroll("right")}
                        className="hidden sm:flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-surface_1/90 border border-container text-text_primary hover:border-custom_blue/50 hover:text-custom_blue shadow-lg backdrop-blur-sm opacity-0 group-hover/carousel:opacity-100 transition-all duration-200 cursor-pointer"
                    >
                        <ChevronRight size={20} />
                    </button>
                )}

                <div
                    ref={scrollRef}
                    onScroll={updateScrollState}
                    className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory py-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {mediaCardData.map((item) => (
                        <div
                            key={item._id}
                            className="shrink-0 w-[165px] sm:w-[215px] lg:w-[240px] snap-start"
                        >
                            <MediaCard {...item} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default MediaCarousel;