import React from "react";
import { Composition } from "remotion";
import { RajaAmpatShort, RAJAAMPAT_FRAMES } from "./videos/raja-ampat/RajaAmpat";

export const Root: React.FC = () => (
  <>
    <Composition id="RajaAmpatFrame" component={RajaAmpatShort} durationInFrames={RAJAAMPAT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
