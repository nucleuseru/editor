import React from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Video } from "@remotion/media";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { VideoProps } from "./schema";

export const VideoSequence: React.FC<{
  videos: VideoProps[];
  filmSpeed: number;
  metadata?: Record<string, { durationInSeconds: number }>;
}> = ({ videos, filmSpeed, metadata = {} }) => {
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

          const actualDuration = Math.max(0, endSeconds - startSeconds);
          const baseDurationInFrames = Math.floor(actualDuration * fps);

          const actualPlaybackRate = video.playbackRate * filmSpeed;
          const scaledDurationInFrames = Math.floor(
            baseDurationInFrames / actualPlaybackRate,
          );
          const nextVideo = videos[index + 1];

          const startFromFrames = Math.floor(startSeconds * fps);
          const endAtFrames = Math.floor(endSeconds * fps);

          acc.push(
            <TransitionSeries.Sequence
              key={`seq-${video.src}-${index}`}
              durationInFrames={Math.max(1, scaledDurationInFrames)}
            >
              <AbsoluteFill style={{ backgroundColor: "black" }}>
                <Video
                  src={getSource(video.src)}
                  playbackRate={actualPlaybackRate}
                  muted={true}
                  trimBefore={startFromFrames}
                  trimAfter={endAtFrames}
                  objectFit="cover"
                  style={{ width: "100%", height: "100%" }}
                />
              </AbsoluteFill>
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
};
