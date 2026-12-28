import React from "react";
import TabButtons from "./TabButtons";
import { tabButtonArray } from "../utils";
import { ProfileBadge } from "./PageComponent/HomePageComp";
import UploadStatusCard, { type UploadItem } from "./UploadStatusCard";

const sampleUploads: UploadItem[] = [
    {
        id: "1",
        fileName: "summer-vlog-4k.mp4",
        thumbnailUrl: "/public/sample-thumb.jpg",
        fileSize: "248.4 MB",
        progress: 64,
        status: "uploading",
    },
    {
        id: "2",
        fileName: "podcast-ep-12-master.wav",
        fileSize: "86.2 MB",
        progress: 100,
        status: "uploaded",
    },
    {
        id: "3",
        fileName: "behind-the-scenes.mp4",
        fileSize: "512.0 MB",
        progress: 0,
        status: "failed",
    },
];

const TabComponent = (): React.JSX.Element => {
    return (
        <aside className="side-tab-container bg-surface_1 fixed bottom-0 left-0 right-0 lg:static lg:h-100vh lg:w-[15vw] lg:flex flex-col justify-between lg:px-4 lg:py-4 col-span-1 row-span-3 z-10 overflow-hidden">
            <div className="flex flex-col gap-4 min-w-0">
                <div className="logo-container hidden lg:flex flex-row gap-x-4 justify-center items-center">
                    <div className="logo-icon shrink-0">
                        <img src="/public/streamvibe-logo.png" alt="" width={50} height={50} />
                    </div>
                    <div className="logo-text min-w-0">
                        <h4 className="logo-head text-center lg:text-2xl text-text_label truncate">StreamVibe</h4>
                        <p className="logo-para text-center lg:text-base text-text_label truncate">Video + Audio Stream</p>
                    </div>
                </div>
                <div className="side-tab-btns flex flex-row justify-between lg:flex-col lg:gap-2">
                    {tabButtonArray.map((val) => (
                        <TabButtons key={val.buttonName} icon={val.buttonIcon} label={val.buttonName} path={val.path} />
                    ))}
                </div>
                <UploadStatusCard items={sampleUploads} maxVisibleItems={1} />
            </div>
            <div className="profile-badge-container hidden lg:static lg:flex flex-row items-center">
                <ProfileBadge userName="John Doe" profileImageURL="/public/profile.png" />
            </div>
        </aside>
    );
};

export default TabComponent;