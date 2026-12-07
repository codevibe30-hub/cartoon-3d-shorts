import React from "react";
import { Composition } from "remotion";
import { RajaYogyaShort, RAJAYOGYA_FRAMES } from "./videos/raja-yogya/RajaYogya";

export const Root: React.FC = () => (
  <>
    <Composition id="RajaYogyaFrame" component={RajaYogyaShort} durationInFrames={RAJAYOGYA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
