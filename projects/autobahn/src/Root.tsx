import React from "react";
import { Composition } from "remotion";
import { AutobahnShort, AUTOBAHN_FRAMES } from "./videos/autobahn/Autobahn";

export const Root: React.FC = () => (
  <>
    <Composition id="AutobahnFrame" component={AutobahnShort} durationInFrames={AUTOBAHN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
