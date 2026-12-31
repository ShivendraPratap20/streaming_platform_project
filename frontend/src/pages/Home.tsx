import React from "react";
import { useQuery } from "@tanstack/react-query";
import Banner from "../components/PageComponent/HomePageComp/Banner";
import api from "../api/axios";
import MediaCarousel from "../components/PageComponent/HomePageComp/MediaCarousel";
import { useDispatch } from "react-redux";
import { setHomeMediaData } from "../redux/slice/homeMediaDataSlice";
import { type HomeMediaCardData } from "../utils/interfaces";

export default function Home(): React.JSX.Element {
    const dispatch = useDispatch();
    const { isSuccess, data } = useQuery({
        queryKey: ['trendingMediaData'],
        queryFn: async () => {
            const data: HomeMediaCardData = await api.get('/media/homeMedia');
            dispatch(setHomeMediaData(data));
            return data;
        }
    });

    return <>
        <main className="flex flex-col gap-y-5  p-0 ">


            <Banner />
            {isSuccess && <MediaCarousel
                title="Trending"
                mediaCardData={data.trendingMedia} />
            }
            {isSuccess && <MediaCarousel
                title="Movies"
                mediaCardData={data.movieMedia} />
            }
            {isSuccess && <MediaCarousel
                title="Music"
                mediaCardData={data.musicMedia} />
            }
        </main>
    </>
}