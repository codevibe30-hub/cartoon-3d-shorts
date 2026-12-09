import React from "react";
import { Composition } from "remotion";
import { IkiPalegShort, IKIPALEG_FRAMES } from "./videos/ikipaleg/IkiPaleg";

export const Root: React.FC = () => (
  <>
    <Composition id="IkiPalegFrame" component={IkiPalegShort} durationInFrames={IKIPALEG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
