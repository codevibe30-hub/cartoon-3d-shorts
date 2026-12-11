import React from "react";
import { Composition } from "remotion";
import { SadeShort, SADE_FRAMES } from "./videos/sade/Sade";

export const Root: React.FC = () => (
  <>
    <Composition id="SadeFrame" component={SadeShort} durationInFrames={SADE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
