import React from "react";
import { Composition } from "remotion";
import { TomatinaShort, TOMATINA_FRAMES } from "./videos/tomatina/Tomatina";

export const Root: React.FC = () => (
  <>
    <Composition id="TomatinaFrame" component={TomatinaShort} durationInFrames={TOMATINA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
