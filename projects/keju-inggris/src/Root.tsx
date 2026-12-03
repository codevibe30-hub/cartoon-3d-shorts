import React from "react";
import { Composition } from "remotion";
import { KejuInggrisShort, KEJUINGGRIS_FRAMES } from "./videos/keju-inggris/KejuInggris";

export const Root: React.FC = () => (
  <>
    <Composition id="KejuInggrisFrame" component={KejuInggrisShort} durationInFrames={KEJUINGGRIS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
