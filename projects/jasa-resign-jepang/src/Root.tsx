import React from "react";
import { Composition } from "remotion";
import { ResignShort, RESIGN_FRAMES } from "./videos/resign/Resign";

export const Root: React.FC = () => (
  <>
    <Composition id="ResignFrame" component={ResignShort} durationInFrames={RESIGN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
