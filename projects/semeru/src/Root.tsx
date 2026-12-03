import React from "react";
import { Composition } from "remotion";
import { SemeruShort, SEMERU_FRAMES } from "./videos/semeru/Semeru";

export const Root: React.FC = () => (
  <>
    <Composition id="SemeruFrame" component={SemeruShort} durationInFrames={SEMERU_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
