import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { OffthreadVideo, staticFile, useVideoConfig } from "remotion";
import { VideoProps } from "./schema";

export interface VideoSequenceProps {
  videos: VideoProps[];
  metadata: Record<string, { durationInSeconds: number }>;
}

export function VideoSequence({ videos, metadata }: VideoSequenceProps) {
  const { fps } = useVideoConfig();
  const presentationForType = (type: string) => {
    switch (type) {
      case "fade":
        return fade();
      case "slide":
        return slide();
      case "wipe":
        return wipe();
      default:
        return fade();
    }
  };

  const getSource = (src: string) => {
    if (!src) return "https://remotion.media/video.mp4";
    return src.startsWith("http") ? src : staticFile(src);
  };

  if (videos.length === 0) {
    return null;
  }

  return (
    <TransitionSeries>
      {videos.reduce(
        (acc: React.ReactNode[], video: VideoProps, index: number) => {
          const meta = metadata[video.src] || { durationInSeconds: 5 };
          const startSeconds = video.trimStartInSeconds ?? 0;
          const endSeconds = video.trimEndInSeconds ?? meta.durationInSeconds;

          const nextVideo = videos[index + 1];
          const actualDuration = Math.max(0, endSeconds - startSeconds);
          const actualPlaybackRate = video.playbackRate;
          const scaledDurationInFrames = Math.floor(
            (actualDuration * fps) / actualPlaybackRate,
          );

          const startFromFrames = Math.floor(
            (startSeconds * fps) / actualPlaybackRate,
          );
          const endAtFrames = Math.floor(
            (endSeconds * fps) / actualPlaybackRate,
          );

          acc.push(
            <TransitionSeries.Sequence
              key={`seq-${video.src}-${index}`}
              durationInFrames={Math.max(1, scaledDurationInFrames)}
            >
              <OffthreadVideo
                muted={true}
                trimAfter={endAtFrames}
                src={getSource(video.src)}
                trimBefore={startFromFrames}
                playbackRate={actualPlaybackRate}
              />
            </TransitionSeries.Sequence>,
          );

          if (nextVideo && video.transition !== "none") {
            acc.push(
              <TransitionSeries.Transition
                key={`trans-${video.src}-${index}`}
                // @ts-expect-error presentation types differ between transitions
                presentation={presentationForType(video.transition)}
                timing={linearTiming({
                  durationInFrames: video.transitionDurationInFrames,
                })}
              />,
            );
          }

          return acc;
        },
        [],
      )}
    </TransitionSeries>
  );
}
