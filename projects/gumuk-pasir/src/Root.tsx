import React from "react";
import { Composition } from "remotion";
import { GumukPasirShort, GUMUK_PASIR_FRAMES } from "./videos/gumuk-pasir/GumukPasir";

export const Root: React.FC = () => (
  <>
    <Composition id="GumukPasirFrame" component={GumukPasirShort} durationInFrames={GUMUK_PASIR_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
