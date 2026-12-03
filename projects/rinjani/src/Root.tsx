import React from "react";
import { Composition } from "remotion";
import { RinjaniShort, RINJANI_FRAMES } from "./videos/rinjani/Rinjani";

export const Root: React.FC = () => (
  <>
    <Composition id="RinjaniFrame" component={RinjaniShort} durationInFrames={RINJANI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
