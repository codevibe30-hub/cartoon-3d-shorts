import React from "react";
import { Composition } from "remotion";
import { JomonSugiShort, JOMONSUGI_FRAMES } from "./videos/jomon-sugi/JomonSugi";

export const Root: React.FC = () => (
  <>
    <Composition id="JomonSugiFrame" component={JomonSugiShort} durationInFrames={JOMONSUGI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
