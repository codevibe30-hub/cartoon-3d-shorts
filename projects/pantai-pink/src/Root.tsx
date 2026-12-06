import React from "react";
import { Composition } from "remotion";
import { PantaiPinkShort, PANTAIPINK_FRAMES } from "./videos/pantai-pink/PantaiPink";

export const Root: React.FC = () => (
  <>
    <Composition id="PantaiPinkFrame" component={PantaiPinkShort} durationInFrames={PANTAIPINK_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
