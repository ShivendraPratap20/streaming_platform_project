import { useQuery } from "@tanstack/react-query";
import { type UseQueryResult } from "@tanstack/react-query";
import { useModalContext } from "../../../context/ModalContext";
import MediaCardContainer from "../../MediaCardContainer";
import api from "../../../api/axios";
import { type User, type MediaDataType } from "../../../utils/interfaces";
import { CountCard, Dashboard } from "../ProfilePageComp";
import { Play, Upload } from "lucide-react";
import PlaylistCardContainer from "../../PlaylistCardContainer";

const MySpace = (): React.JSX.Element => {
    const { isLoading: favIsLoading, isError: favIsError, data: favData }: UseQueryResult = useQuery({
        queryKey: ['favMediaData'],
        queryFn: async (): Promise<MediaDataType[]> => {
            const data: MediaDataType[] = await api.get("/user/myFavorites");
            return data;
        },
    });

    return (<>
        {(!favIsLoading && !favIsError) && <MediaCardContainer
            title="My Favorites"
            mediaCardData={favData}
        />}
        <PlaylistCardContainer />
    </>);
};


const MyDashboard = (): React.JSX.Element | undefined => {
    const { openModal }: { openModal: (param: string) => void } = useModalContext();

    const { isLoading, isError, data }: UseQueryResult = useQuery({
        queryKey: ["dashDt"],
        queryFn: async () => {
            const data: User = await api.get("/media/dashboard");
            return data;
        }
    });

    if (isLoading) {
        return (
            <div className="min-h-screen bg-page_bg flex items-center justify-center p-6">
                <p className="text-lg text-text_label animate-pulse">Loading Dashboard data...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-page_bg flex items-center justify-center p-6">
                <p className="text-lg text-error bg-error/10 border border-error/30 px-6 py-4 rounded-xl">
                    Error while loading dashboard data
                </p>
            </div>
        );
    }

    if (!isLoading && !isError && data) {
        return (
            <div className="min-h-screen bg-page_bg text-text_primary p-4 sm:p-6 lg:p-8 pb-24">
                <div className="max-w-7xl mx-auto space-y-8">
                    {/* Responsive Grid for Count Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <CountCard title="Total Media" number={data[0].totalMediaCount} icon={Play} />
                        <CountCard title="Video" number={data[0].videoMedia.count} icon={Play} />
                        <CountCard title="Audio" number={data[0].audioMedia.count} icon={Play} />
                        <CountCard title="Total Views" number={12} icon={Play} />
                    </div>

                    <Dashboard
                        mediaFilesArray={[...data[0].videoMedia.files, ...data[0].audioMedia.files]}
                    />
                </div>

                {/* Fixed Floating Action Button */}
                <button
                    className="fixed right-5 bottom-5 sm:right-8 sm:bottom-8 bg-dark_blue hover:bg-custom_blue text-custom_blue hover:text-text_primary border border-custom_blue/30 px-5 py-3.5 flex items-center gap-2.5 rounded-2xl shadow-lg shadow-black/40 transition-all duration-200 cursor-pointer font-medium"
                    onClick={() => openModal("upload")}
                >
                    <Upload size={22} />
                    <span>Upload Media</span>
                </button>
            </div>
        );
    }
};

export {
    MySpace,
    MyDashboard,
}