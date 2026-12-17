import React from "react";
import { Composition } from "remotion";
import { PudingFrame } from "./Puding";
export const Root: React.FC = () => (
  <Composition id="PudingFrame" component={PudingFrame} durationInFrames={1698} fps={30} width={1080} height={1920} />
);
