import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { type HomeMediaCardData } from "../../utils/interfaces";


const initialState: HomeMediaCardData = {
  trendingMedia: [],
  movieMedia: [],
  musicMedia: [],
};

const homeMediaDataSlice = createSlice({
    name: "homeMediaData",
    initialState,
    reducers: {
        setHomeMediaData: (state, action: PayloadAction<HomeMediaCardData>) => {
            state.trendingMedia = action.payload.trendingMedia;
            state.movieMedia = action.payload.movieMedia;
            state.musicMedia = action.payload.musicMedia;
        },
    },
});

export const { setHomeMediaData } = homeMediaDataSlice.actions;

export default homeMediaDataSlice.reducer;