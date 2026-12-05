import React from "react";
import { Composition } from "remotion";
import { PulauKelinciShort, PULAU_FRAMES } from "./videos/pulau-kelinci/PulauKelinci";

export const Root: React.FC = () => (
  <>
    <Composition id="PulauKelinciFrame" component={PulauKelinciShort} durationInFrames={PULAU_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
