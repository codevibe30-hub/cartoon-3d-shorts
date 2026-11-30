import React from "react";
import { Composition } from "remotion";
import { BakarBatuShort, BAKARBATU_FRAMES } from "./videos/bakar-batu/BakarBatu";

export const Root: React.FC = () => (
  <>
    <Composition id="BakarBatuFrame" component={BakarBatuShort} durationInFrames={BAKARBATU_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
