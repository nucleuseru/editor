import { z } from "zod";

export const audioSchema = z.object({
  src: z.string(),
  volume: z.number().default(1),
  playbackRate: z.number().default(1),
});

export const videoSchema = z.object({
  src: z.string(),
  playbackRate: z.number().min(0.1).max(10).default(1),
  trimStartInSeconds: z.number().optional(),
  trimEndInSeconds: z.number().optional(),
  transition: z.enum(["none", "fade", "slide", "wipe"]).default("none"),
  transitionDurationInFrames: z.number().default(24),
});

export const editorSchema = z.object({
  introText: z.string().default("Intro Title"),
  introDurationInFrames: z.number().default(60),
  outroText: z.string().default("Outro Title"),
  outroDurationInFrames: z.number().default(60),
  width: z.number().default(1280),
  height: z.number().default(768),
  filmSpeed: z.number().default(1),
  fps: z.number().default(24),
  videos: z.array(videoSchema).default([]),
  captionsSrc: z.string().optional(),
  backgroundMusic: audioSchema.optional(),
  voiceover: audioSchema.optional(),
});

export type EditorProps = z.infer<typeof editorSchema>;
export type VideoProps = z.infer<typeof videoSchema>;
export type AudioProps = z.infer<typeof audioSchema>;
