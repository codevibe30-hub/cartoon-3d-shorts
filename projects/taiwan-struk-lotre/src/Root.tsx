import React from "react";
import { Composition } from "remotion";
import { TaiwanStrukShort, TAIWANSTRUK_FRAMES } from "./videos/taiwanstruk/TaiwanStruk";

export const Root: React.FC = () => (
  <>
    <Composition id="TaiwanStrukFrame" component={TaiwanStrukShort} durationInFrames={TAIWANSTRUK_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
