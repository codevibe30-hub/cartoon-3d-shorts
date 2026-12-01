import React from "react";
import { Composition } from "remotion";
import { NikahAnimeShort, NIKAH_ANIME_FRAMES } from "./videos/nikah-anime/NikahAnime";

export const Root: React.FC = () => (
  <>
    <Composition id="NikahAnimeFrame" component={NikahAnimeShort} durationInFrames={NIKAH_ANIME_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
