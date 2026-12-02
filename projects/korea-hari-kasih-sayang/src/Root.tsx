import React from "react";
import { Composition } from "remotion";
import { KoreaHariKasihSayangShort, KOREA_HARI_KASIH_SAYANG_FRAMES } from "./videos/korea-hari-kasih-sayang/KoreaHariKasihSayang";

export const Root: React.FC = () => (
  <>
    <Composition id="KoreaHariKasihSayangFrame" component={KoreaHariKasihSayangShort} durationInFrames={KOREA_HARI_KASIH_SAYANG_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
