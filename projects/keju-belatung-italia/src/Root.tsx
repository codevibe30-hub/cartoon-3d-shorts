import React from "react";
import { Composition } from "remotion";
import { CasuMarzuShort, CASUMARZU_FRAMES } from "./videos/casumarzu/CasuMarzu";

export const Root: React.FC = () => (
  <>
    <Composition id="CasuMarzuFrame" component={CasuMarzuShort} durationInFrames={CASUMARZU_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
