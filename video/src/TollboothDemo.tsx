import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { TIMELINE } from "./components/theme";
import {
  Scene01Problem,
  Scene02Live402,
  Scene03Guardrails,
  Scene04GnowebSvg,
  Scene05Composability,
  Scene06Closing,
} from "./scenes/Scenes";

export const TollboothDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#101816" }}>
      {/* Restrained modern tech ambient bed */}
      <Audio src={staticFile("audio/ambient-bed.mp3")} volume={0.38} />

      {/* Subtle transition & event confirmation SFX */}
      <Sequence from={TIMELINE.s2.from} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx-transition.mp3")} volume={0.4} />
      </Sequence>
      <Sequence from={TIMELINE.s2.from + 580} durationInFrames={12}>
        <Audio src={staticFile("audio/sfx-confirm.mp3")} volume={0.35} />
      </Sequence>
      <Sequence from={TIMELINE.s3.from} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx-transition.mp3")} volume={0.4} />
      </Sequence>
      <Sequence from={TIMELINE.s3.from + 190} durationInFrames={12}>
        <Audio src={staticFile("audio/sfx-reject.mp3")} volume={0.35} />
      </Sequence>
      <Sequence from={TIMELINE.s4.from} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx-transition.mp3")} volume={0.4} />
      </Sequence>
      <Sequence from={TIMELINE.s5.from} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx-transition.mp3")} volume={0.4} />
      </Sequence>
      <Sequence from={TIMELINE.s5.from + 95} durationInFrames={12}>
        <Audio src={staticFile("audio/sfx-confirm.mp3")} volume={0.35} />
      </Sequence>
      <Sequence from={TIMELINE.s6.from} durationInFrames={15}>
        <Audio src={staticFile("audio/sfx-transition.mp3")} volume={0.4} />
      </Sequence>

      {/* Six connected scenes totaling exactly 3,540 frames (01:58 @ 30fps) */}
      <Sequence from={TIMELINE.s1.from} durationInFrames={TIMELINE.s1.duration}>
        <Scene01Problem />
      </Sequence>
      <Sequence from={TIMELINE.s2.from} durationInFrames={TIMELINE.s2.duration}>
        <Scene02Live402 />
      </Sequence>
      <Sequence from={TIMELINE.s3.from} durationInFrames={TIMELINE.s3.duration}>
        <Scene03Guardrails />
      </Sequence>
      <Sequence from={TIMELINE.s4.from} durationInFrames={TIMELINE.s4.duration}>
        <Scene04GnowebSvg />
      </Sequence>
      <Sequence from={TIMELINE.s5.from} durationInFrames={TIMELINE.s5.duration}>
        <Scene05Composability />
      </Sequence>
      <Sequence from={TIMELINE.s6.from} durationInFrames={TIMELINE.s6.duration}>
        <Scene06Closing />
      </Sequence>
    </AbsoluteFill>
  );
};
