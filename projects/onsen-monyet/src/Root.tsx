import React from "react";
import { Composition } from "remotion";
import { OnsenMonyetShort, ONSENMONYET_FRAMES } from "./videos/onsen-monyet/OnsenMonyet";

export const Root: React.FC = () => (
  <>
    <Composition id="OnsenMonyetFrame" component={OnsenMonyetShort} durationInFrames={ONSENMONYET_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
