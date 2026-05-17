import { Caption, parseSrt } from "@remotion/captions";
import { useCallback, useEffect, useState } from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";

export function CaptionsDisplay({ src }: { src: string }) {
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
    const startFrame = (caption.startMs / 1000) * fps;
    const endFrame = (caption.endMs / 1000) * fps;
    const durationInFrames = Math.max(1, endFrame - startFrame);

    return (
      <Sequence
        key={index}
        from={Math.floor(startFrame)}
        durationInFrames={Math.floor(durationInFrames)}
      >
        <AbsoluteFill
          style={{
            justifyContent: "flex-end",
            alignItems: "center",
            paddingBottom: "5%",
          }}
        >
          <div
            style={{
              fontSize: 40,
              color: "white",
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
