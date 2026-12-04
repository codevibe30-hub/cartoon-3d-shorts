import React from "react";
import { Composition } from "remotion";
import { DanauNyosShort, DANAUNYOS_FRAMES } from "./videos/danau-nyos/DanauNyos";

export const Root: React.FC = () => (
  <>
    <Composition id="DanauNyosFrame" component={DanauNyosShort} durationInFrames={DANAUNYOS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
