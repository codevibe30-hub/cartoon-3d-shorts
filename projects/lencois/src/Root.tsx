import React from "react";
import { Composition } from "remotion";
import { LencoisShort, LENCOIS_FRAMES } from "./videos/lencois/Lencois";

export const Root: React.FC = () => (
  <>
    <Composition id="LencoisFrame" component={LencoisShort} durationInFrames={LENCOIS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
