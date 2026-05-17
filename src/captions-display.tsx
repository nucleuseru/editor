import { Caption, parseSrt } from "@remotion/captions";
import { useCallback, useEffect, useState } from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";

export interface CaptionsDisplayProps {
  src: string;
  playbackRate: number;
}

export function CaptionsDisplay({ src, playbackRate }: CaptionsDisplayProps) {
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { fps } = useVideoConfig();

  const fetchCaptions = useCallback(async () => {
    try {
      const response = await fetch(
        src.startsWith("http") ? src : staticFile(src),
      );
      const text = await response.text();
      const { captions: parsed } = parseSrt({ input: text });

      setCaptions(parsed);
    } catch (e) {
      console.warn("Failed to load captions:", e);
      setCaptions([]);
    }
  }, [src]);

  useEffect(() => {
    fetchCaptions();
  }, [fetchCaptions]);

  if (!captions || captions.length === 0) {
    return null;
  }

  return captions.map((caption, index) => {
    const duration = Math.max(0, caption.endMs - caption.startMs) / 1000;
    const durationInFrames = Math.floor((duration * fps) / playbackRate);

    const startFrame = Math.floor(
      (caption.startMs * fps) / (playbackRate * 1000),
    );

    return (
      <Sequence
        key={index}
        from={startFrame}
        durationInFrames={Math.max(1, durationInFrames)}
      >
        <AbsoluteFill
          style={{
            justifyContent: "flex-end",
            alignItems: "center",
            paddingBottom: "4%",
          }}
        >
          <div
            style={{
              fontSize: 32,
              color: "white",
              whiteSpace: "pre",
              fontWeight: "bold",
              textAlign: "center",
              fontFamily: "sans-serif",
              textShadow:
                "-3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0px 4px 10px rgba(0,0,0,0.5)",
            }}
          >
            {caption.text}
          </div>
        </AbsoluteFill>
      </Sequence>
    );
  });
}
