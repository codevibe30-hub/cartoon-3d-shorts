import React from "react";
import { Composition } from "remotion";
import { KoreaSupRumputLautShort, KOREA_SUP_RUMPUT_LAUT_FRAMES } from "./videos/korea-sup-rumput-laut/KoreaSupRumputLaut";

export const Root: React.FC = () => (
  <>
    <Composition id="KoreaSupRumputLautFrame" component={KoreaSupRumputLautShort} durationInFrames={KOREA_SUP_RUMPUT_LAUT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
