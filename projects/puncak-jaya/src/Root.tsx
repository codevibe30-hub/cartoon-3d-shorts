import React from "react";
import { Composition } from "remotion";
import { PuncakJayaShort, PUNCAK_JAYA_FRAMES } from "./videos/puncak-jaya/PuncakJaya";

export const Root: React.FC = () => (
  <>
    <Composition id="PuncakJayaFrame" component={PuncakJayaShort} durationInFrames={PUNCAK_JAYA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
