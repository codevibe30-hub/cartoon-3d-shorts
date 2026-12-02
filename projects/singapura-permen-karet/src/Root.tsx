import React from "react";
import { Composition } from "remotion";
import { SingapuraPermenKaretShort, SINGAPURA_FRAMES } from "./videos/singapura-permen-karet/SingapuraPermenKaret";

export const Root: React.FC = () => (
  <>
    <Composition id="SingapuraPermenKaretFrame" component={SingapuraPermenKaretShort} durationInFrames={SINGAPURA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
