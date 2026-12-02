import React from "react";
import { Composition } from "remotion";
import { TiwahShort, TIWAH_FRAMES } from "./videos/tiwah/Tiwah";

export const Root: React.FC = () => (
  <>
    <Composition id="TiwahFrame" component={TiwahShort} durationInFrames={TIWAH_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
