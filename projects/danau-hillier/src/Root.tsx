import React from "react";
import { Composition } from "remotion";
import { DanauHillierShort, HILLIER_FRAMES } from "./videos/danau-hillier/DanauHillier";

export const Root: React.FC = () => (
  <>
    <Composition id="HillierFrame" component={DanauHillierShort} durationInFrames={HILLIER_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
