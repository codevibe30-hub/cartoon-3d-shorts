import React from "react";
import { Composition } from "remotion";
import { BayiBaliShort, BAYI_FRAMES } from "./videos/bayi-bali/BayiBali";

export const Root: React.FC = () => (
  <>
    <Composition id="BayiBaliFrame" component={BayiBaliShort} durationInFrames={BAYI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
