import React from "react";
import { Composition } from "remotion";
import { AirTerjunDarahShort, DARAH_FRAMES } from "./videos/air-terjun-darah/AirTerjunDarah";

export const Root: React.FC = () => (
  <>
    <Composition id="DarahFrame" component={AirTerjunDarahShort} durationInFrames={DARAH_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
