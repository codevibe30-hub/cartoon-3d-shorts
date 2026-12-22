import React from "react";
import { Composition } from "remotion";
import { BalonShort, BALON_FRAMES } from "./videos/balon/Balon";
export const Root: React.FC = () => (
  <Composition id="BalonFrame" component={BalonShort} durationInFrames={BALON_FRAMES} fps={30} width={1080} height={1920} />
);
