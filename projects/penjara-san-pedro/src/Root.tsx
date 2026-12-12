import React from "react";
import { Composition } from "remotion";
import { SanPedroShort, SANPEDRO_FRAMES } from "./videos/sanpedro/SanPedro";

export const Root: React.FC = () => (
  <>
    <Composition id="SanPedroFrame" component={SanPedroShort} durationInFrames={SANPEDRO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
