import React from "react";
import { Composition } from "remotion";
import { CentraliaShort, CENTRALIA_FRAMES } from "./videos/centralia/Centralia";

export const Root: React.FC = () => (
  <>
    <Composition id="CentraliaFrame" component={CentraliaShort} durationInFrames={CENTRALIA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
