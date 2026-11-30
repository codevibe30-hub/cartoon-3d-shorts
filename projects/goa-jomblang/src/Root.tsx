import React from "react";
import { Composition } from "remotion";
import { GoaJomblangShort, JOMBLANG_FRAMES } from "./videos/goa-jomblang/GoaJomblang";

export const Root: React.FC = () => (
  <>
    <Composition id="JomblangFrame" component={GoaJomblangShort} durationInFrames={JOMBLANG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
