import React from "react";
import { Composition } from "remotion";
import { RichatShort, RICHAT_FRAMES } from "./videos/richat/Richat";

export const Root: React.FC = () => (
  <>
    <Composition id="RichatFrame" component={RichatShort} durationInFrames={RICHAT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
