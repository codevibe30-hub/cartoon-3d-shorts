import React from "react";
import { Composition } from "remotion";
import { VenesiaMerpatiShort, VENESIAMERPATI_FRAMES } from "./videos/venesiamerpati/VenesiaMerpati";

export const Root: React.FC = () => (
  <>
    <Composition id="VenesiaMerpatiFrame" component={VenesiaMerpatiShort} durationInFrames={VENESIAMERPATI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
