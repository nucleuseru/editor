import {
  CalculateMetadataFunction,
  Composition,
  getStaticFiles,
  staticFile,
} from "remotion";
import { EditorComposition } from "./editor-composition";
import { getMediaDuration } from "./get-media-duration";
import { EditorProps, editorSchema } from "./schema";

async function calculateMetadata({
  props,
}: Parameters<CalculateMetadataFunction<EditorProps>>[0]) {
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
  let backgroundMusicDurationInSeconds = 0;

  if (props.backgroundMusic?.src) {
    try {
      const urlToFetch = props.backgroundMusic.src.startsWith("http")
        ? props.backgroundMusic.src
        : staticFile(props.backgroundMusic.src);
      backgroundMusicDurationInSeconds = await getMediaDuration(urlToFetch);
    } catch (err) {
      console.warn("Could not fetch background music duration", err);
    }
  }

  for (let i = 0; i < currentVideos.length; i++) {
    const v = currentVideos[i];
    const meta = { durationInSeconds: 5 };
    try {
      const srcToFetch = v.src || "https://remotion.media/video.mp4";
      const urlToFetch = srcToFetch.startsWith("http")
        ? srcToFetch
        : staticFile(srcToFetch);
      meta.durationInSeconds = await getMediaDuration(urlToFetch);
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
      (actualDuration * props.fps) / v.playbackRate,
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

  return {
    durationInFrames,
    fps: props.fps,
    width: props.width,
    height: props.height,
    props: {
      ...props,
      videoMetadata,
      videos: currentVideos,
      backgroundMusicDurationInSeconds,
    },
  };
}

export function RemotionRoot() {
  return (
    <Composition
      id="EditorComposition"
      schema={editorSchema}
      component={EditorComposition}
      calculateMetadata={calculateMetadata}
      defaultProps={{
        fps: 24,
        width: 1280,
        height: 768,
        captionsSrc: "caption.srt",
        introDurationInFrames: 144,
        outroDurationInFrames: 144,
        introText:
          "OVIE UWANGUE TO OVIE OKOROVIE\nTHE DIVINE MIGRATION AND\nRENEWAL OF UVWIE KINGDOM",
        outroText:
          "Ovie Uwangue • Ovie Okorovie\nThe Divine Migration\nThe Renewal of Uvwie",
        voiceover: { src: "voiceover.mp3", volume: 1, playbackRate: 1.2 },
        backgroundMusic: {
          src: "instrumentation.mp3",
          volume: 0.1,
          playbackRate: 1,
        },
        videos: [
          {
            src: "videos/step_1.mp4",
            playbackRate: 0.7,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_2.mp4",
            playbackRate: 0.7,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_3.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_4.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_5.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_6.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_7.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_9.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
            trimEndInSeconds: 10,
          },
          {
            src: "videos/step_10.mp4",
            playbackRate: 0.9,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
            trimEndInSeconds: 9.5,
          },
          {
            src: "videos/step_11.mp4",
            playbackRate: 0.85,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_12.mp4",
            playbackRate: 0.85,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_13.mp4",
            playbackRate: 0.85,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_14.mp4",
            playbackRate: 1,
            transition: "slide" as const,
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
            playbackRate: 1.1,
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
            src: "videos/step_17.mp4",
            playbackRate: 1,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
            trimEndInSeconds: 16,
          },
          {
            src: "videos/step_23.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_24.mp4",
            playbackRate: 0.7,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_25.mp4",
            playbackRate: 0.7,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_8.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_26.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_21.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_27.mp4",
            playbackRate: 0.8,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_19.mp4",
            playbackRate: 0.7,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_29.mp4",
            playbackRate: 0.7,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_31.mp4",
            playbackRate: 0.65,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
            trimEndInSeconds: 10,
          },
          {
            src: "videos/step_28.mp4",
            playbackRate: 0.6,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_30.mp4",
            playbackRate: 0.6,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
          },
          {
            src: "videos/step_32.mp4",
            playbackRate: 0.67,
            transition: "fade" as const,
            transitionDurationInFrames: 24,
            trimEndInSeconds: 17,
          },
          {
            src: "videos/step_33.mp4",
            playbackRate: 0.6,
            transition: "none" as const,
            transitionDurationInFrames: 24,
            trimEndInSeconds: 3,
          },
        ],
      }}
    />
  );
}
