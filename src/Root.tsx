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

  console.log(currentVideos);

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
        videos: [],
        width: 1280,
        height: 768,
        captionsSrc: "caption.srt",
        introDurationInFrames: 144,
        outroDurationInFrames: 144,
        introText: "Welcome to the Editor",
        outroText: "Thanks for watching",
        voiceover: { src: "voiceover.mp3", volume: 1, playbackRate: 1 },
        backgroundMusic: {
          src: "instrumentation.mp3",
          volume: 0.1,
          playbackRate: 1,
        },
      }}
    />
  );
}
