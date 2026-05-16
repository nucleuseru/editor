import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AbsoluteFill, staticFile, useDelayRender, Sequence, useVideoConfig, useCurrentFrame } from 'remotion';
import { parseSrt, createTikTokStyleCaptions, TikTokPage, Caption } from '@remotion/captions';

const SWITCH_CAPTIONS_EVERY_MS = 1200;
const HIGHLIGHT_COLOR = '#ffdf00'; // Yellow highlight

const CaptionPage: React.FC<{ page: TikTokPage }> = ({ page }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Current time relative to the start of the sequence
  const currentTimeMs = (frame / fps) * 1000;
  // Convert to absolute time by adding the page start
  const absoluteTimeMs = page.startMs + currentTimeMs;

  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: '10%' }}>
      <div 
        style={{ 
          fontSize: 80, 
          fontWeight: 'bold', 
          whiteSpace: 'pre',
          textAlign: 'center',
          fontFamily: 'sans-serif',
          textShadow: '-3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0px 4px 10px rgba(0,0,0,0.5)'
        }}
      >
        {page.tokens.map((token) => {
          const isActive = token.fromMs <= absoluteTimeMs && token.toMs > absoluteTimeMs;
          return (
            <span
              key={token.fromMs}
              style={{ color: isActive ? HIGHLIGHT_COLOR : 'white' }}
            >
              {token.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const CaptionsDisplay: React.FC<{ src: string; filmSpeed: number }> = ({ src, filmSpeed }) => {
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender());
  const { fps } = useVideoConfig();

  const fetchCaptions = useCallback(async () => {
    try {
      const response = await fetch(src.startsWith('http') ? src : staticFile(src));
      const text = await response.text();
      const { captions: parsed } = parseSrt({ input: text });
      
      // Scale captions based on filmSpeed to keep sync with voiceover
      const scaledCaptions = parsed.map(c => ({
        ...c,
        startMs: c.startMs / filmSpeed,
        endMs: c.endMs / filmSpeed,
        timestampMs: c.timestampMs ? c.timestampMs / filmSpeed : null
      }));

      setCaptions(scaledCaptions);
      continueRender(handle);
    } catch (e) {
      console.warn('Failed to load captions:', e);
      setCaptions([]);
      continueRender(handle);
    }
  }, [src, filmSpeed, continueRender, handle]);

  useEffect(() => {
    fetchCaptions();
  }, [fetchCaptions]);

  const pages = useMemo(() => {
    if (!captions || captions.length === 0) return [];
    return createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: SWITCH_CAPTIONS_EVERY_MS,
    }).pages;
  }, [captions]);

  if (!captions || captions.length === 0 || pages.length === 0) {
    return null;
  }

  return (
    <AbsoluteFill>
      {pages.map((page, index) => {
        const nextPage = pages[index + 1] ?? null;
        const startFrame = (page.startMs / 1000) * fps;
        const endFrame = Math.min(
          nextPage ? (nextPage.startMs / 1000) * fps : Infinity,
          startFrame + (SWITCH_CAPTIONS_EVERY_MS / 1000) * fps,
        );
        const durationInFrames = Math.max(1, endFrame - startFrame);

        return (
          <Sequence
            key={index}
            from={Math.floor(startFrame)}
            durationInFrames={Math.floor(durationInFrames)}
            layout="none"
          >
            <CaptionPage page={page} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
