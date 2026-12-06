import React from "react";
import { Composition } from "remotion";
import { WineFountainShort, WINEFOUNTAIN_FRAMES } from "./videos/wine-fountain/WineFountain";

export const Root: React.FC = () => (
  <>
    <Composition id="WineFountainFrame" component={WineFountainShort} durationInFrames={WINEFOUNTAIN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
