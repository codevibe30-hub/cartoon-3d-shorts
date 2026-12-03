import React from "react";
import { Composition } from "remotion";
import { AuroraShort, AURORA_FRAMES } from "./videos/aurora/Aurora";

export const Root: React.FC = () => (
  <>
    <Composition id="AuroraFrame" component={AuroraShort} durationInFrames={AURORA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
