import React from "react";
import { Composition } from "remotion";
import { KorowaiShort, KOROWAI_FRAMES } from "./videos/korowai/Korowai";

export const Root: React.FC = () => (
  <>
    <Composition id="KorowaiFrame" component={KorowaiShort} durationInFrames={KOROWAI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
