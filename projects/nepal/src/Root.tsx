import React from "react";
import { Composition } from "remotion";
import { NepalShort, NEPAL_FRAMES } from "./videos/nepal/Nepal";

export const Root: React.FC = () => (
  <>
    <Composition id="NepalFrame" component={NepalShort} durationInFrames={NEPAL_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
