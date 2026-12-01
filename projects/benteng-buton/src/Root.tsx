import React from "react";
import { Composition } from "remotion";
import { BentengButonShort, BENTENG_BUTON_FRAMES } from "./videos/benteng-buton/BentengButon";

export const Root: React.FC = () => (
  <>
    <Composition id="BentengButonFrame" component={BentengButonShort} durationInFrames={BENTENG_BUTON_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
