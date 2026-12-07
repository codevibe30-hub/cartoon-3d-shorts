import React from "react";
import { Composition } from "remotion";
import { KelelawarShort, KELELAWAR_FRAMES } from "./videos/perpustakaan-kelelawar/Kelelawar";

export const Root: React.FC = () => (
  <>
    <Composition id="KelelawarFrame" component={KelelawarShort} durationInFrames={KELELAWAR_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
