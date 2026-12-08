import React from "react";
import { Composition } from "remotion";
import { ParisTiruanShort, PARIS_FRAMES } from "./videos/paris-tiruan/ParisTiruan";

export const Root: React.FC = () => (
  <>
    <Composition id="ParisTiruanFrame" component={ParisTiruanShort} durationInFrames={PARIS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
