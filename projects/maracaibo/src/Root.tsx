import React from "react";
import { Composition } from "remotion";
import { MaracaiboShort, MARACAIBO_FRAMES } from "./videos/maracaibo/Maracaibo";

export const Root: React.FC = () => (
  <>
    <Composition id="MaracaiboFrame" component={MaracaiboShort} durationInFrames={MARACAIBO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
