import React from "react";
import { Composition } from "remotion";
import { SungaiMendidihShort, SUNGAI_FRAMES } from "./videos/sungai-mendidih/SungaiMendidih";

export const Root: React.FC = () => (
  <>
    <Composition id="SungaiFrame" component={SungaiMendidihShort} durationInFrames={SUNGAI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
