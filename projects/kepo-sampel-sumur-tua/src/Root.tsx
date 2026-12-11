import React from "react";
import { Composition } from "remotion";
import { KepoFrame } from "./KepoFrame";
import timing from "./timing.json";

export const Root: React.FC = () => (
  <Composition
    id="KepoFrame"
    component={KepoFrame}
    durationInFrames={timing.totalFrames}
    fps={timing.fps}
    width={1920}
    height={1080}
  />
);
