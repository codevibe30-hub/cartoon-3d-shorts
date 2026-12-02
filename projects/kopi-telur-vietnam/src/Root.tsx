import React from "react";
import { Composition } from "remotion";
import { KopiTelurVietnamShort, KOPI_TELUR_VIETNAM_FRAMES } from "./videos/kopi-telur-vietnam/KopiTelurVietnam";

export const Root: React.FC = () => (
  <>
    <Composition id="KopiTelurVietnamFrame" component={KopiTelurVietnamShort} durationInFrames={KOPI_TELUR_VIETNAM_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
