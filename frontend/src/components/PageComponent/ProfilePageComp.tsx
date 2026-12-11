import { Pencil } from "lucide-react";
import { type LucideIcon, Video, Music, } from "lucide-react";
import type { User } from "../../utils/interfaces";
import { useModalContext } from "../../context/ModalContext";
import ProfilePicture from "../ProfilePicture";

const ProfileCard = (props: User): React.JSX.Element => {
    const { openModal, setModalData }: { openModal: (param: string) => void } = useModalContext();

    return (
        <div className="profile_container_background rounded-2xl relative overflow-hidden">
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage: "url('/thumbnail.png')"
                }}
            />
            <div className="profile_container_surface flex flex-col gap-4 md:flex-row justify-between items-center p-4 relative z-10 bg-gradient-to-r from-black/80 via-black/40 to-transparent">
                <div className="profile flex flex-row items-start gap-4 md:w-1/2">
                    <ProfilePicture
                        userName={props.userName}
                        imageSrc={props.profilePicture}
                        onImageChange={() => { }}
                    />
                    <div>
                        <h1 className="text-text_primary text-4xl">{props.userName || ""}</h1>
                        <h4 className="text-text_label text-lg">{props.userID || ""}</h4>
                        <span className="flex flex-row items-center gap-2 text-text_label">
                            {
                                props.profileTag?.map((val: string, idx: number) =>
                                    <p key={`${val}_${idx}`}>{val}</p>
                                )
                            }
                        </span>
                        <p className="text-text_label">{props.aboutUserInfo || ""}</p>
                    </div>
                </div>
                <div className="profile_button">
                    <button
                        type="button"
                        className="flex flex-row gap-2 justify-center items-center p-3 sm:text-base md:text-lg text-text_label bg-container rounded-xl"
                        onClick={() => {
                            setModalData(props)
                            openModal('update')
                        }}
                    >
                        <Pencil size={25} color="var(--color-text_label)" />
                        Edit
                    </button>
                </div>
            </div>
        </div>
    );
};

const CountCard = ({ icon: Icon, title, number, }: {
    icon: LucideIcon; title: string; number: number;
}): React.JSX.Element => {
    return (
        <div className="flex flex-row gap-2 p-4 lg:flex-1 bg-surface_1 rounded-2xl">
            <div className="p-4 rounded-full bg-custom_purple flex items-center justify-center">
                <Icon size={30} color="var(--color-text_primary)" />
            </div>
            <div>
                <p className="md:text-lg lg:text-xl text-text_primary">{title}</p>
                <p className="md:text-lg lg:text-lg text-text_label">{number}</p>
            </div>
        </div>
    );
};

const DashboardCard = ({ mediaName, mediaType, fileStatus, createdAt }: any) => {
    const colorArray: Record<string, { bgColor: string; textColor: string }> = {
        UPLOADING: {
            bgColor: "bg-uploading-bg",
            textColor: "text-uploading-text",
        },
        UPLOADED: {
            bgColor: "bg-uploaded-bg",
            textColor: "text-uploaded-text",
        },
        QUEUED: {
            bgColor: "bg-queued-bg",
            textColor: "text-queued-text",
        },
        PROCESSING: {
            bgColor: "bg-processing-bg",
            textColor: "text-processing-text",
        },
        READY: {
            bgColor: "bg-ready-bg",
            textColor: "text-ready-text",
        },
        FAILED: {
            bgColor: "bg-failed-bg/20 border border-failed-bg/40",
            textColor: "text-failed-text",
        },
    };

    const statusStyle = colorArray[fileStatus] ?? {
        bgColor: "bg-container",
        textColor: "text-text_label",
    };

    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-3.5 sm:p-4 rounded-xl bg-page_bg/40 hover:bg-container border border-transparent hover:border-custom_purple/20 transition-colors duration-200">
            {/* Thumbnail & Name */}
            <div className="flex items-center gap-3.5 min-w-0 md:w-[45%]">
                <img
                    src="/profile.png"
                    alt={mediaName}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0 bg-container"
                />
                <p className="text-base sm:text-lg font-medium text-text_primary truncate">
                    {mediaName}
                </p>
            </div>

            {/* Metadata Row (stacks cleanly on mobile, inline on desktop) */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 sm:gap-6 md:w-[55%]">
                {/* Media Type */}
                <div className="flex items-center gap-2 text-text_label">
                    {mediaType === "video" ? (
                        <Video size={20} className="shrink-0" />
                    ) : (
                        <Music size={20} className="shrink-0" />
                    )}
                    <span className="text-sm sm:text-base capitalize">{mediaType}</span>
                </div>

                {/* Status Badge */}
                <div className={`${statusStyle.bgColor} px-3 py-1 rounded-full shrink-0`}>
                    <span className={`${statusStyle.textColor} text-xs sm:text-sm font-semibold tracking-wide`}>
                        {fileStatus}
                    </span>
                </div>

                {/* Date */}
                <div className="text-sm sm:text-base text-text_label whitespace-nowrap">
                    {createdAt}
                </div>
            </div>
        </div>
    );
};

const Dashboard = ({ mediaFilesArray }: any) => {
    return (
        <section className="bg-surface_1 border border-container rounded-2xl p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h1 className="text-xl sm:text-2xl font-semibold text-text_primary">
                    Your Uploaded Media
                </h1>
                <span className="text-sm text-text_label bg-container px-3 py-1 rounded-full">
                    {mediaFilesArray.length} {mediaFilesArray.length === 1 ? "file" : "files"}
                </span>
            </div>

            <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto pr-1">
                {mediaFilesArray.length === 0 ? (
                    <p className="text-center text-text_label py-10">No media uploaded yet.</p>
                ) : (
                    mediaFilesArray.map((val: any, idx: number) => (
                        <DashboardCard key={val.id ?? idx} {...val} />
                    ))
                )}
            </div>
        </section>
    );
};
export {
    ProfileCard,
    CountCard,
    Dashboard,
}