import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const IntroOutro: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Fade in first 15 frames, fade out last 15 frames
  const opacity = interpolate(
    frame,
    [0, 15, durationInFrames - 15, durationInFrames - 1],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' }}>
      <h1
        style={{
          color: 'white',
          opacity,
          fontSize: '5rem',
          textAlign: 'center',
          fontFamily: 'sans-serif',
          margin: 0,
        }}
      >
        {text}
      </h1>
    </AbsoluteFill>
  );
};
