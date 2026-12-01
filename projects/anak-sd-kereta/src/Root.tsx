import React from "react";
import { Composition } from "remotion";
import { AnakSdKeretaShort, ANAK_SD_KERETA_FRAMES } from "./videos/anak-sd-kereta/AnakSdKereta";

export const Root: React.FC = () => (
  <>
    <Composition id="AnakSdKeretaFrame" component={AnakSdKeretaShort} durationInFrames={ANAK_SD_KERETA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
