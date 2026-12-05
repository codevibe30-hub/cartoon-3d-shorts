import React from "react";
import { Composition } from "remotion";
import { FujiPostShort, FUJI_FRAMES } from "./videos/kantor-pos-fuji/FujiPost";

export const Root: React.FC = () => (
  <>
    <Composition id="KantorPosFujiFrame" component={FujiPostShort} durationInFrames={FUJI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
