import React from "react";
import { Composition } from "remotion";
import { KrakatauShort, KRAKATAU_FRAMES } from "./videos/krakatau/Krakatau";

export const Root: React.FC = () => (
  <Composition
    id="KrakatauFrame"
    component={KrakatauShort}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={KRAKATAU_FRAMES}
    defaultProps={{}}
  />
);
