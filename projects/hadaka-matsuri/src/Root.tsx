import React from "react";
import { Composition } from "remotion";
import { HadakaShort, HADAKA_FRAMES } from "./videos/hadaka/Hadaka";

export const Root: React.FC = () => (
  <>
    <Composition id="HadakaFrame" component={HadakaShort} durationInFrames={HADAKA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
