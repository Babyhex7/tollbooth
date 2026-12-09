import { Composition } from "remotion";
import { TIMELINE } from "./components/theme";
import { TollboothDemo } from "./TollboothDemo";

export const RemotionRoot = () => {
  return (
    <Composition
      id="TollboothDemo"
      component={TollboothDemo}
      durationInFrames={TIMELINE.totalFrames}
      fps={TIMELINE.fps}
      width={1920}
      height={1080}
    />
  );
};
