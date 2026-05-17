import { useMemo } from "react";
import {
  AbsoluteFill,
  Html5Audio,
  Loop,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { CaptionsDisplay } from "./captions-display";
import { IntroOutro } from "./intro-outro";
import { EditorProps } from "./schema";
import { VideoSequence } from "./video-sequence";

export type EditorCompositionProps = EditorProps & {
  videoMetadata?: Record<string, { durationInSeconds: number }>;
  backgroundMusicDurationInSeconds?: number;
};

function getSource(src: string) {
  if (!src) return "";
  return src.startsWith("http") ? src : staticFile(src);
}

export function EditorComposition({
  videos,
  voiceover,
  introText,
  outroText,
  captionsSrc,
  backgroundMusic,
  videoMetadata = {},
  introDurationInFrames,
  outroDurationInFrames,
  backgroundMusicDurationInSeconds = 0,
}: EditorCompositionProps) {
  const { fps } = useVideoConfig();

  const totalVideoDuration = useMemo(() => {
    let total = 0;
    for (let i = 0; i < videos.length; i++) {
      const v = videos[i];
      const meta = videoMetadata[v.src] || { durationInSeconds: 5 };
      const start = v.trimStartInSeconds ?? 0;
      const end = v.trimEndInSeconds ?? meta.durationInSeconds;
      const actualDuration = Math.max(0, end - start);
      const scaledDuration = Math.floor(
        (actualDuration * fps) / v.playbackRate,
      );

      total += scaledDuration;
      if (i < videos.length - 1 && v.transition !== "none") {
        total -= v.transitionDurationInFrames;
      }
    }
    return Math.max(1, total);
  }, [videos, videoMetadata, fps]);

  const voiceoverStart = introDurationInFrames;
  const voiceoverDuration = totalVideoDuration;

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {introDurationInFrames > 0 && (
        <Sequence durationInFrames={introDurationInFrames}>
          <IntroOutro text={introText} />
        </Sequence>
      )}

      {videos.length > 0 && (
        <Sequence
          from={introDurationInFrames}
          durationInFrames={totalVideoDuration}
        >
          <VideoSequence videos={videos} metadata={videoMetadata} />
        </Sequence>
      )}

      {voiceover && videos.length > 0 && captionsSrc && (
        <Sequence
          from={introDurationInFrames}
          durationInFrames={totalVideoDuration}
        >
          <CaptionsDisplay
            src={captionsSrc}
            playbackRate={voiceover.playbackRate ?? 1}
          />
        </Sequence>
      )}

      {outroDurationInFrames > 0 && (
        <Sequence
          from={introDurationInFrames + totalVideoDuration}
          durationInFrames={outroDurationInFrames}
        >
          <IntroOutro text={outroText} />
        </Sequence>
      )}

      {backgroundMusic && (
        <Loop
          durationInFrames={Math.max(
            1,
            Math.floor(backgroundMusicDurationInSeconds * fps),
          )}
        >
          <Html5Audio
            src={getSource(backgroundMusic.src)}
            volume={() => backgroundMusic.volume ?? 1}
            playbackRate={backgroundMusic.playbackRate ?? 1}
          />
        </Loop>
      )}

      {voiceover && (
        <Sequence
          from={voiceoverStart}
          durationInFrames={Math.max(1, voiceoverDuration)}
        >
          <Html5Audio
            src={getSource(voiceover.src)}
            volume={() => voiceover.volume ?? 1}
            playbackRate={voiceover.playbackRate ?? 1}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
}
