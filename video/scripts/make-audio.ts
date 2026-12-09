import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const AUDIO_DIR = path.join(ROOT, "public", "audio");

function runFfmpeg(args: string[]) {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: "inherit" });
}

function main() {
  mkdirSync(AUDIO_DIR, { recursive: true });

  // 1. Minimal modern tech-documentary ambient bed (118s, warm low harmonic pad + soft pulse, -18 dB)
  const bedOut = path.join(AUDIO_DIR, "ambient-bed.mp3");
  runFfmpeg([
    "-f",
    "lavfi",
    "-i",
    "aevalsrc='0.14*sin(2*PI*110*t)*(0.75+0.25*sin(2*PI*0.25*t)) + 0.08*sin(2*PI*164.81*t)*(0.8+0.2*sin(2*PI*0.18*t)) + 0.05*sin(2*PI*220*t)*(0.6+0.4*sin(2*PI*0.5*t)) + 0.04*sin(2*PI*329.63*t)*exp(-2.5*mod(t,2.0))':s=44100:d=118",
    "-af",
    "lowpass=f=900,highpass=f=60,volume=0.35,afade=t=in:st=0:d=2.0,afade=t=out:st=114.5:d=3.5",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "192k",
    bedOut,
  ]);

  // 2. Subtle transition whoosh/pulse (0.35s)
  const transOut = path.join(AUDIO_DIR, "sfx-transition.mp3");
  runFfmpeg([
    "-f",
    "lavfi",
    "-i",
    "aevalsrc='0.22*sin(2*PI*(180+140*t)*t)*exp(-9*t)':s=44100:d=0.35",
    "-af",
    "lowpass=f=1200,volume=0.45",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    transOut,
  ]);

  // 3. Crisp digital confirm chime (0.25s)
  const confirmOut = path.join(AUDIO_DIR, "sfx-confirm.mp3");
  runFfmpeg([
    "-f",
    "lavfi",
    "-i",
    "aevalsrc='(0.2*sin(2*PI*587.33*t) + 0.16*sin(2*PI*880*t))*exp(-14*t)':s=44100:d=0.25",
    "-af",
    "volume=0.42",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    confirmOut,
  ]);

  // 4. Restrained reject tone (0.28s)
  const rejectOut = path.join(AUDIO_DIR, "sfx-reject.mp3");
  runFfmpeg([
    "-f",
    "lavfi",
    "-i",
    "aevalsrc='(0.22*sin(2*PI*220*t) + 0.12*sin(2*PI*207.65*t))*exp(-11*t)':s=44100:d=0.28",
    "-af",
    "lowpass=f=600,volume=0.4",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    rejectOut,
  ]);

  console.log("Generated ambient-bed.mp3 + 3 restrained SFX in video/public/audio/");
}

main();
