import React from "react";
import { Composition } from "remotion";
import { BlokShort, BLOK_FRAMES } from "./videos/blok/Blok";

export const Root: React.FC = () => (
  <>
    <Composition id="BlokFrame" component={BlokShort} durationInFrames={BLOK_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
