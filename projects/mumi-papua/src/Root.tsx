import React from "react";
import { Composition } from "remotion";
import { MumiPapuaShort, MUMIPAPUA_FRAMES } from "./videos/mumipapua/MumiPapua";

export const Root: React.FC = () => (
  <>
    <Composition id="MumiPapuaFrame" component={MumiPapuaShort} durationInFrames={MUMIPAPUA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
