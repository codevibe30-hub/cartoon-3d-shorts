import React from "react";
import { Composition } from "remotion";
import { CerroShort, CERRO_FRAMES } from "./videos/cerro/Cerro";

export const Root: React.FC = () => (
  <>
    <Composition id="CerroFrame" component={CerroShort} durationInFrames={CERRO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
