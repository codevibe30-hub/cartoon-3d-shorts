import React from "react";
import { Composition } from "remotion";
import { GendongShort, GENDONG_FRAMES } from "./videos/gendong/Gendong";

export const Root: React.FC = () => (
  <>
    <Composition id="GendongFrame" component={GendongShort} durationInFrames={GENDONG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
