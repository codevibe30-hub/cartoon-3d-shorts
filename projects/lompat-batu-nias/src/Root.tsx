import React from "react";
import { Composition } from "remotion";
import { LompatBatuShort, LOMPATBATU_FRAMES } from "./videos/lompat-batu-nias/LompatBatu";

export const Root: React.FC = () => (
  <>
    <Composition id="LompatBatuFrame" component={LompatBatuShort} durationInFrames={LOMPATBATU_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
