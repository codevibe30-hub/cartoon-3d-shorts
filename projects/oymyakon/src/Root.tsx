import React from "react";
import { Composition } from "remotion";
import { OymyakonShort, OYMYAKON_FRAMES } from "./videos/oymyakon/Oymyakon";

export const Root: React.FC = () => (
  <>
    <Composition id="OymyakonFrame" component={OymyakonShort} durationInFrames={OYMYAKON_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
