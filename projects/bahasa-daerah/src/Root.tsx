import React from "react";
import { Composition } from "remotion";
import { BahasaDaerahShort, BAHASA_FRAMES } from "./videos/bahasa-daerah/BahasaDaerah";

export const Root: React.FC = () => (
  <>
    <Composition id="BahasaDaerahFrame" component={BahasaDaerahShort} durationInFrames={BAHASA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
