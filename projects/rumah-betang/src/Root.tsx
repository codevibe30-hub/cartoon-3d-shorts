import React from "react";
import { Composition } from "remotion";
import { RumahBetangShort, RUMAH_BETANG_FRAMES } from "./videos/rumah-betang/RumahBetang";

export const Root: React.FC = () => (
  <>
    <Composition id="RumahBetangFrame" component={RumahBetangShort} durationInFrames={RUMAH_BETANG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
