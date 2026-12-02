import React from "react";
import { Composition } from "remotion";
import { KoreaTintaMerahShort, KOREA_FRAMES } from "./videos/korea-tinta-merah/KoreaTintaMerah";

export const Root: React.FC = () => (
  <>
    <Composition id="KoreaTintaMerahFrame" component={KoreaTintaMerahShort} durationInFrames={KOREA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
