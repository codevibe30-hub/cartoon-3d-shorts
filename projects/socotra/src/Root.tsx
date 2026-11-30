import React from "react";
import { Composition } from "remotion";
import { SocotraShort, SOCOTRA_FRAMES } from "./videos/socotra/Socotra";

export const Root: React.FC = () => (
  <>
    <Composition id="SocotraFrame" component={SocotraShort} durationInFrames={SOCOTRA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
