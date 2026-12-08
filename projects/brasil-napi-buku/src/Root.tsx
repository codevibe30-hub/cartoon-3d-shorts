import React from "react";
import { Composition } from "remotion";
import { BrasilShort, BRASIL_FRAMES } from "./videos/brasil/Brasil";

export const Root: React.FC = () => (
  <>
    <Composition id="BrasilFrame" component={BrasilShort} durationInFrames={BRASIL_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
