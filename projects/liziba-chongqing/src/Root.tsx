import React from "react";
import { Composition } from "remotion";
import { LizibaShort, LIZIBA_FRAMES } from "./videos/liziba/Liziba";

export const Root: React.FC = () => (
  <>
    <Composition id="LizibaFrame" component={LizibaShort} durationInFrames={LIZIBA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
