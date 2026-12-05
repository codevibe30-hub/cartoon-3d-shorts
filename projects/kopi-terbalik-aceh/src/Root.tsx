import React from "react";
import { Composition } from "remotion";
import { KopiKhopShort, KOPI_FRAMES } from "./videos/kopi-terbalik-aceh/KopiKhop";

export const Root: React.FC = () => (
  <>
    <Composition id="KopiTerbalikAcehFrame" component={KopiKhopShort} durationInFrames={KOPI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
