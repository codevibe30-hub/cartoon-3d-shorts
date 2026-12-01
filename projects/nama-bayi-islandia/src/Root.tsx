import React from "react";
import { Composition } from "remotion";
import { NamaBayiIslandiaShort, NAMA_BAYI_FRAMES } from "./videos/nama-bayi-islandia/NamaBayiIslandia";

export const Root: React.FC = () => (
  <>
    <Composition id="NamaBayiIslandiaFrame" component={NamaBayiIslandiaShort} durationInFrames={NAMA_BAYI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
