import React from "react";
import { Composition } from "remotion";
import { DanakilShort, DANAKIL_FRAMES } from "./videos/danakil/Danakil";

export const Root: React.FC = () => (
  <>
    <Composition id="DanakilFrame" component={DanakilShort} durationInFrames={DANAKIL_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
