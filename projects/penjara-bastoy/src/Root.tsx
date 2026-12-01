import React from "react";
import { Composition } from "remotion";
import { PenjaraBastoyShort, PENJARA_BASTOY_FRAMES } from "./videos/penjara-bastoy/PenjaraBastoy";

export const Root: React.FC = () => (
  <>
    <Composition id="PenjaraBastoyFrame" component={PenjaraBastoyShort} durationInFrames={PENJARA_BASTOY_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
