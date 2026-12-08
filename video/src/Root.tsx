import { Composition } from "remotion";
import { TollboothDemo } from "./TollboothDemo";

export const RemotionRoot = () => {
  return (
    <Composition
      id="TollboothDemo"
      component={TollboothDemo}
      durationInFrames={1950}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
