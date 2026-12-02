import React from "react";
import { Composition } from "remotion";
import { KuilPemutusHubunganShort, KUIL_PEMUTUS_HUBUNGAN_FRAMES } from "./videos/kuil-pemutus-hubungan/KuilPemutusHubungan";

export const Root: React.FC = () => (
  <>
    <Composition id="KuilPemutusHubunganFrame" component={KuilPemutusHubunganShort} durationInFrames={KUIL_PEMUTUS_HUBUNGAN_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
