import React from "react";
import { Composition } from "remotion";
import { CooberShort, COOBER_FRAMES } from "./videos/coober/Coober";

export const Root: React.FC = () => (
  <>
    <Composition id="CooberFrame" component={CooberShort} durationInFrames={COOBER_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
