import React from "react";
import { Composition } from "remotion";
import { WaitomoShort, WAITOMO_FRAMES } from "./videos/waitomo/Waitomo";

export const Root: React.FC = () => (
  <>
    <Composition id="WaitomoFrame" component={WaitomoShort} durationInFrames={WAITOMO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
