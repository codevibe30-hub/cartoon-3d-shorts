import React from "react";
import { Composition } from "remotion";
import { MantanShort, MANTAN_FRAMES } from "./videos/mantan/Mantan";

export const Root: React.FC = () => (
  <>
    <Composition id="MantanFrame" component={MantanShort} durationInFrames={MANTAN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
