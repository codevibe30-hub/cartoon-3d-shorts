import React from "react";
import { Composition } from "remotion";
import { NaicaShort, NAICA_FRAMES } from "./videos/naica/Naica";

export const Root: React.FC = () => (
  <>
    <Composition id="NaicaFrame" component={NaicaShort} durationInFrames={NAICA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
