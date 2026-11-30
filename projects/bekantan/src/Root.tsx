import React from "react";
import { Composition } from "remotion";
import { BekantanShort, BEKANTAN_FRAMES } from "./videos/bekantan/Bekantan";

export const Root: React.FC = () => (
  <>
    <Composition id="BekantanFrame" component={BekantanShort} durationInFrames={BEKANTAN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
