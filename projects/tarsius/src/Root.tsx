import React from "react";
import { Composition } from "remotion";
import { TarsiusShort, TARSIUS_FRAMES } from "./videos/tarsius/Tarsius";

export const Root: React.FC = () => (
  <>
    <Composition id="TarsiusFrame" component={TarsiusShort} durationInFrames={TARSIUS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
