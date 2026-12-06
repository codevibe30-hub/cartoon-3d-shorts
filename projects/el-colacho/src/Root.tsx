import React from "react";
import { Composition } from "remotion";
import { ElColachoShort, ELCOLACHO_FRAMES } from "./videos/el-colacho/ElColacho";

export const Root: React.FC = () => (
  <>
    <Composition id="ElColachoFrame" component={ElColachoShort} durationInFrames={ELCOLACHO_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
