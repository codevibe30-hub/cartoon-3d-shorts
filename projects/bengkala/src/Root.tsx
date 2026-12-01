import React from "react";
import { Composition } from "remotion";
import { BengkalaShort, BENGKALA_FRAMES } from "./videos/bengkala/Bengkala";

export const Root: React.FC = () => (
  <>
    <Composition id="BengkalaFrame" component={BengkalaShort} durationInFrames={BENGKALA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
