import React from "react";
import { Composition } from "remotion";
import { KantorPosHikkimShort, KANTOR_POS_HIKKIM_FRAMES } from "./videos/kantor-pos-hikkim/KantorPosHikkim";

export const Root: React.FC = () => (
  <>
    <Composition id="KantorPosHikkimFrame" component={KantorPosHikkimShort} durationInFrames={KANTOR_POS_HIKKIM_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
