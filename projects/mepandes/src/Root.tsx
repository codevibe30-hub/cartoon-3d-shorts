import React from "react";
import { Composition } from "remotion";
import { MepandesShort, MEPANDES_FRAMES } from "./videos/mepandes/Mepandes";

export const Root: React.FC = () => (
  <>
    <Composition id="MepandesFrame" component={MepandesShort} durationInFrames={MEPANDES_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
