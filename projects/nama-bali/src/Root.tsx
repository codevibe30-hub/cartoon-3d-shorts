import React from "react";
import { Composition } from "remotion";
import { NamaBaliShort, NAMA_BALI_FRAMES } from "./videos/nama-bali/NamaBali";

export const Root: React.FC = () => (
  <>
    <Composition id="NamaBaliFrame" component={NamaBaliShort} durationInFrames={NAMA_BALI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
