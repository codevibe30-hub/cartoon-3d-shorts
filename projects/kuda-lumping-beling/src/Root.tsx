import React from "react";
import { Composition } from "remotion";
import { KudaShort, KUDA_FRAMES } from "./videos/kuda/Kuda";

export const Root: React.FC = () => (
  <>
    <Composition id="KudaFrame" component={KudaShort} durationInFrames={KUDA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
