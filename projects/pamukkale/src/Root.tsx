import React from "react";
import { Composition } from "remotion";
import { PamukkaleShort, PAMUKKALE_FRAMES } from "./videos/pamukkale/Pamukkale";

export const Root: React.FC = () => (
  <>
    <Composition id="PamukkaleFrame" component={PamukkaleShort} durationInFrames={PAMUKKALE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
