import React from "react";
import { Composition } from "remotion";
import { PandanShort, PANDAN_FRAMES } from "./videos/pandan/Pandan";

export const Root: React.FC = () => (
  <>
    <Composition id="PandanFrame" component={PandanShort} durationInFrames={PANDAN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
