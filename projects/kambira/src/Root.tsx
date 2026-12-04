import React from "react";
import { Composition } from "remotion";
import { KambiraShort, KAMBIRA_FRAMES } from "./videos/kambira/Kambira";

export const Root: React.FC = () => (
  <>
    <Composition id="KambiraFrame" component={KambiraShort} durationInFrames={KAMBIRA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
