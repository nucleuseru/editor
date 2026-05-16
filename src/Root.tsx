import {
  CalculateMetadataFunction,
  Composition,
  getStaticFiles,
  staticFile,
} from "remotion";
import { EditorComposition } from "./EditorComposition";
import { getVideoDuration } from "./getVideoDuration";
import { EditorProps, editorSchema } from "./schema";

export const RemotionRoot = () => {
  const calculateMetadata: CalculateMetadataFunction<EditorProps> = async ({
    props,
  }) => {
    let currentVideos = props.videos;

    if (currentVideos.length === 0) {
      try {
        const allFiles = getStaticFiles();
        const videoFiles = allFiles
          .map((f) => f.name)
          .filter((name) => name.startsWith("videos/") && name.endsWith(".mp4"))
          .sort((a, b) =>
            a.localeCompare(b, undefined, {
              numeric: true,
              sensitivity: "base",
            }),
          );

        if (videoFiles.length > 0) {
          currentVideos = videoFiles.map((src, i) => ({
            src,
            playbackRate: 1,
            transition: i < videoFiles.length - 1 ? "fade" : "none",
            transitionDurationInFrames: props.fps,
          }));
        } else {
          currentVideos = [
            {
              src: "https://remotion.media/video.mp4",
              playbackRate: 1,
              transition: "none",
              transitionDurationInFrames: props.fps,
            },
          ];
        }
      } catch (err) {
        console.warn("Could not read static files dynamically.", err);
        currentVideos = [
          {
            src: "https://remotion.media/video.mp4",
            playbackRate: 1,
            transition: "none",
            transitionDurationInFrames: props.fps,
          },
        ];
      }
    }

    const videoMetadata: Record<string, { durationInSeconds: number }> = {};
    let totalVideoDuration = 0;

    for (let i = 0; i < currentVideos.length; i++) {
      const v = currentVideos[i];
      const meta = { durationInSeconds: 5 };
      try {
        const srcToFetch = v.src || "https://remotion.media/video.mp4";
        const urlToFetch = srcToFetch.startsWith("http")
          ? srcToFetch
          : staticFile(srcToFetch);
        meta.durationInSeconds = await getVideoDuration(urlToFetch);
      } catch (err) {
        console.warn(
          `Could not fetch metadata for video ${v.src}, using fallback.`,
          err,
        );
      }

      videoMetadata[v.src] = meta;

      const start = v.trimStartInSeconds ?? 0;
      const end = v.trimEndInSeconds ?? meta.durationInSeconds;
      const actualDuration = Math.max(0, end - start);
      const scaledDuration = Math.floor(
        (actualDuration * props.fps) / (v.playbackRate * props.filmSpeed),
      );

      totalVideoDuration += scaledDuration;

      if (i < currentVideos.length - 1 && v.transition !== "none") {
        totalVideoDuration -= v.transitionDurationInFrames;
      }
    }

    const durationInFrames = Math.max(
      1,
      props.introDurationInFrames +
        totalVideoDuration +
        props.outroDurationInFrames,
    );

    const calculatedProps = {
      ...props,
      introDurationInFrames: props.fps * 6,
      outroDurationInFrames: props.fps * 6,
      videos: currentVideos,
    };

    return {
      durationInFrames,
      fps: props.fps,
      width: props.width,
      height: props.height,
      props: {
        ...calculatedProps,
        videoMetadata,
      },
    };
  };

  return (
    <Composition
      id="EditorComposition"
      schema={editorSchema}
      component={EditorComposition}
      calculateMetadata={calculateMetadata}
      defaultProps={{
        introDurationInFrames: 144,
        outroDurationInFrames: 144,
        introText: "Welcome to the Editor",
        outroText: "Thanks for watching",
        fps: 24,
        width: 1280,
        height: 768,
        filmSpeed: 1,
        videos: [
          {
            src: "videos/step_1.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_2.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_3.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_4.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_5.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_6.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_7.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_8.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_9.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_10.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_11.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_12.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_13.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_14.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_15.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_16.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_17.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_18.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_19.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_20.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_21.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_22.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_23.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_24.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_25.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_26.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_27.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_28.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_29.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_30.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_31.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_32.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_33.mp4",
            playbackRate: 1,
            transition: "none" as const,
            transitionDurationInFrames: 24,
          },
        ],
        backgroundMusic: {
          src: "instrumentation.mp3",
          volume: 0.1,
          playbackRate: 1,
        },
        captionsSrc: "caption.srt",
        voiceover: { src: "voiceover.mp3", volume: 1, playbackRate: 1 },
      }}
    />
  );
};
