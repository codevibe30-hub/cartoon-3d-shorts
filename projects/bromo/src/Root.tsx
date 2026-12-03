import React from "react";
import { Composition } from "remotion";
import { BromoShort, BROMO_FRAMES } from "./videos/bromo/Bromo";

export const Root: React.FC = () => (
  <>
    <Composition id="BromoFrame" component={BromoShort} durationInFrames={BROMO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
