import React from "react";
import { Composition } from "remotion";
import { AlaskaSatuGedungShort, ALASKASATUGEDUNG_FRAMES } from "./videos/alaska-satu-gedung/AlaskaSatuGedung";

export const Root: React.FC = () => (
  <>
    <Composition id="AlaskaSatuGedungFrame" component={AlaskaSatuGedungShort} durationInFrames={ALASKASATUGEDUNG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
