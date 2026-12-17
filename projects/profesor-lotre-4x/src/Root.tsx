import React from "react";
import { Composition } from "remotion";
import { WabahMenari } from "./Wabah";
export const Root: React.FC = () => (
  <Composition id="WabahMenari" component={WabahMenari} durationInFrames={1875} fps={30} width={1080} height={1920} />
);
