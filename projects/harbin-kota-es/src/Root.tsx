import React from "react";
import { Composition } from "remotion";
import { HarbinKotaEsShort, HARBIN_FRAMES } from "./videos/harbin-kota-es/HarbinKotaEs";

export const Root: React.FC = () => (
  <>
    <Composition id="HarbinKotaEsFrame" component={HarbinKotaEsShort} durationInFrames={HARBIN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
