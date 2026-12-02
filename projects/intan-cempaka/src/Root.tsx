import React from "react";
import { Composition } from "remotion";
import { IntanCempakaShort, INTAN_FRAMES } from "./videos/intan-cempaka/IntanCempaka";

export const Root: React.FC = () => (
  <>
    <Composition id="IntanCempakaFrame" component={IntanCempakaShort} durationInFrames={INTAN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
