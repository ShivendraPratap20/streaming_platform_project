import React from "react";
import { useSelector } from "react-redux";
import { ChevronRight, LogIn } from "lucide-react";
import MediaCard from "../MediaCard";
import { useModalContext } from "../../context/ModalContext";
import useAuth from '../../hooks/useAuth';
import { useNavigate } from "react-router";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import api from "../../api/axios";
interface ProfileBadgeProps {
    userName: string;
    profileImageURL: string;
    variant?: "sidebar" | "header";
}

const useHomeMediaData = () => {
    const homeMediaData = useSelector((state: any) => state.homeMediaData);
    return homeMediaData;
};

const ProfileBadge = ({
    userName,
    profileImageURL,
    variant = "sidebar",
}: ProfileBadgeProps): React.JSX.Element => {
    const { openModal }: { openModal: (modalType: string) => void } = useModalContext();
    const { isLoading, data, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const displayName = isAuthenticated ? data?.userName || userName : "Sign In";
    const subLabel = isAuthenticated ? "View profile" : "Guest account";

    const clickHandler = () => {
        if (isLoading) return;
        isAuthenticated ? navigate("/profile") : openModal("login");
    };

    if (isLoading) {
        return (
            <div
                className={`flex items-center gap-3 rounded-2xl bg-container/80 border border-custom_purple/15 animate-pulse ${variant === "header" ? "px-2.5 py-1.5" : "w-full p-2.5"
                    }`}
            >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-surface_1 shrink-0" />
                <div className="hidden sm:flex flex-col gap-1.5 min-w-0 flex-1">
                    <div className="h-3 w-24 rounded bg-surface_1" />
                    <div className="h-2.5 w-16 rounded bg-surface_1/70" />
                </div>
            </div>
        );
    }

    return (
        <button
            type="button"
            onClick={clickHandler}
            aria-label={isAuthenticated ? `Open profile for ${displayName}` : "Sign in to your account"}
            className={`group flex items-center justify-between gap-2.5 rounded-2xl bg-container/90 hover:bg-dark_blue border border-custom_purple/20 hover:border-custom_blue/50 transition-all duration-200 cursor-pointer text-left shadow-sm hover:shadow-md hover:shadow-black/25 ${variant === "header"
                ? "px-2 py-1.5 sm:px-3 sm:py-1.5 max-w-[200px] sm:max-w-[240px]"
                : "w-full p-2.5"
                }`}
        >
            <div className="flex items-center gap-2.5 min-w-0">
 
                <div className="relative shrink-0">
                    <img
                        src={profileImageURL}
                        alt={`${displayName}'s profile`}
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover ring-2 ring-custom_purple/40 group-hover:ring-custom_blue transition-all duration-200 bg-surface_1"
                    />
                    <span
                        title={isAuthenticated ? "Signed in" : "Signed out"}
                        className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-container ${isAuthenticated ? "bg-ready-bg" : "bg-queued-bg"
                            }`}
                    />
                </div>

                <div
                    className={`flex flex-col min-w-0 ${variant === "header" ? "hidden md:flex" : "flex"
                        }`}
                >
                    <span className="text-sm font-semibold text-text_primary group-hover:text-custom_blue transition-colors truncate">
                        {displayName}
                    </span>
                    <span className="text-[11px] text-text_label truncate">
                        {subLabel}
                    </span>
                </div>
            </div>

            <div
                className={`shrink-0 text-text_label group-hover:text-custom_blue transition-transform duration-200 ${variant === "header" ? "hidden md:flex group-hover:translate-x-0.5" : "flex group-hover:translate-x-0.5"
                    }`}
            >
                {isAuthenticated ? <ChevronRight size={17} /> : <LogIn size={16} />}
            </div>
        </button>
    );
};

const MoviesTab = (): React.JSX.Element => {
    const { movieMedia } = useHomeMediaData();
    return (
        <div className="flex flex-col gap-4">
            <h1 className="md:text-xl lg:text-3xl text-text_primary">Movies</h1>
            <div className="flex flex-row flex-wrap gap-2 gap-y-2  justify-start">
                {
                    movieMedia.length > 0 ? (
                        movieMedia.map((movie: any) => (
                            <div key={movie._id}>
                                <MediaCard {...movie} />
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-text_secondary">No movies available.</p>
                    )
                }
            </div>
        </div>
    );
};

const MusicTab = (): React.JSX.Element => {
    const { musicMedia } = useHomeMediaData();
    return (
        <div className="flex flex-col gap-4">
            <h1 className="md:text-xl lg:text-3xl text-text_primary">Music</h1>
            <div className="flex flex-row flex-wrap gap-2 gap-y-2 ">
                {
                    musicMedia.length > 0 ? (
                        musicMedia.map((song: any) => (
                            <div key={song._id}>
                                <MediaCard {...song} />
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-text_secondary">No music available.</p>
                    )
                }
            </div>
        </div>
    );
};

const UploadsTab = (): React.JSX.Element => {
    return (
        <div className="flex flex-col gap-y-5  overflow-y-auto h-[100vh] scrollbar-thin scrollbar-thumb-container scrollbar-track-surface_2">
            <h1 className="text-xl font-bold text-text_primary">Uploads Tab</h1>
        </div>
    );
};

const FavoritesTab = (): React.JSX.Element => {
    const { isLoading, isError, error, data }: UseQueryResult = useQuery({
        queryKey: ['favDt'],
        queryFn: async () => {
            const data = await api.get("/user/myFavorites");
            return data;
        }

    });
    if (isLoading)
        return <h1>Loading</h1>;

    else if (!isLoading && isError)
        return <h1>Something went wrong</h1>

    else if (!isLoading && !isError && data)
        return (
            <div className="flex flex-col gap-4">
                <h1 className="md:text-xl lg:text-3xl text-text_primary">My Favorites</h1>
                <div className="flex flex-row flex-wrap gap-2 gap-y-2 ">
                    {
                        data.length > 0 ? (
                            data.map((dt: any) => (
                                <div key={dt._id}>
                                    <MediaCard {...dt} />
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-text_secondary">No music available.</p>
                        )
                    }
                </div>
            </div>
        );

    else return <></>
};

export {
    MoviesTab,
    MusicTab,
    UploadsTab,
    FavoritesTab,
    ProfileBadge,
};