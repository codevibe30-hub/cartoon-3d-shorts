import React from "react";
import { Composition } from "remotion";
import { PasarTerapungShort, PASARTERAPUNG_FRAMES } from "./videos/pasar-terapung/PasarTerapung";

export const Root: React.FC = () => (
  <>
    <Composition id="PasarTerapungFrame" component={PasarTerapungShort} durationInFrames={PASARTERAPUNG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
