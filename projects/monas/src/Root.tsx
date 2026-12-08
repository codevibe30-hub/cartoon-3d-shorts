import React from "react";
import { Composition } from "remotion";
import { MonasShort, MONAS_FRAMES } from "./videos/monas/Monas";

export const Root: React.FC = () => (
  <>
    <Composition id="MonasFrame" component={MonasShort} durationInFrames={MONAS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
