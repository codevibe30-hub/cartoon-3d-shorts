import React from "react";
import { Composition } from "remotion";
import { NatronShort, NATRON_FRAMES } from "./videos/natron/Natron";

export const Root: React.FC = () => (
  <>
    <Composition id="NatronFrame" component={NatronShort} durationInFrames={NATRON_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
