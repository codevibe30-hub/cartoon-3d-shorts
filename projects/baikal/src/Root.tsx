import React from "react";
import { Composition } from "remotion";
import { BaikalShort, BAIKAL_FRAMES } from "./videos/baikal/Baikal";

export const Root: React.FC = () => (
  <>
    <Composition id="BaikalFrame" component={BaikalShort} durationInFrames={BAIKAL_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
