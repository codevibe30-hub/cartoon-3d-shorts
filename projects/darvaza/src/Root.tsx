import React from "react";
import { Composition } from "remotion";
import { DarvazaShort, DARVAZA_FRAMES } from "./videos/darvaza/Darvaza";

export const Root: React.FC = () => (
  <Composition
    id="DarvazaFrame"
    component={DarvazaShort}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={DARVAZA_FRAMES}
    defaultProps={{}}
  />
);
