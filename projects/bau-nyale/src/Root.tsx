import React from "react";
import { Composition } from "remotion";
import { BauNyaleShort, BAUNYALE_FRAMES } from "./videos/bau-nyale/BauNyale";

export const Root: React.FC = () => (
  <>
    <Composition id="BauNyaleFrame" component={BauNyaleShort} durationInFrames={BAUNYALE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
