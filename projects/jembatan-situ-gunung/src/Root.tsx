import React from "react";
import { Composition } from "remotion";
import { SituGunungShort, SITUGUNUNG_FRAMES } from "./videos/situ-gunung/SituGunung";

export const Root: React.FC = () => (
  <>
    <Composition id="SituGunungFrame" component={SituGunungShort} durationInFrames={SITUGUNUNG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
