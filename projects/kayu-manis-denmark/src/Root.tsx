import React from "react";
import { Composition } from "remotion";
import { KayuManisShort, KAYUMANIS_FRAMES } from "./videos/kayu-manis-denmark/KayuManis";

export const Root: React.FC = () => (
  <>
    <Composition id="KayuManisFrame" component={KayuManisShort} durationInFrames={KAYUMANIS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
