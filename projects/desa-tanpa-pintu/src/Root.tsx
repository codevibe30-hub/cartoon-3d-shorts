import React from "react";
import { Composition } from "remotion";
import { DesaTanpaPintuShort, DESA_FRAMES } from "./videos/desa-tanpa-pintu/DesaTanpaPintu";

export const Root: React.FC = () => (
  <>
    <Composition id="DesaTanpaPintuFrame" component={DesaTanpaPintuShort} durationInFrames={DESA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
