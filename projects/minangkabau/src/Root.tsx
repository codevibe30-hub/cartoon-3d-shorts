import React from "react";
import { Composition } from "remotion";
import { MinangkabauShort, MINANGKABAU_FRAMES } from "./videos/minangkabau/Minangkabau";

export const Root: React.FC = () => (
  <>
    <Composition id="MinangkabauFrame" component={MinangkabauShort} durationInFrames={MINANGKABAU_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
