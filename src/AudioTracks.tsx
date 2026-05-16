import React from 'react';
import { Audio } from '@remotion/media';
import { Sequence, staticFile } from 'remotion';
import { AudioProps } from './schema';

export const AudioTracks: React.FC<{
  backgroundMusic?: AudioProps;
  voiceover?: AudioProps;
  voiceoverStart: number;
  voiceoverDuration: number;
  filmSpeed: number;
}> = ({ backgroundMusic, voiceover, voiceoverStart, voiceoverDuration, filmSpeed }) => {
  const getSource = (src: string) => {
    if (!src) return '';
    return src.startsWith('http') ? src : staticFile(src);
  };

  return (
    <>
      {backgroundMusic && (
        <Audio
          src={getSource(backgroundMusic.src)}
          volume={() => backgroundMusic.volume ?? 1}
          playbackRate={backgroundMusic.playbackRate ?? 1} // Independent playback rate
        />
      )}
      {voiceover && (
        <Sequence from={voiceoverStart} durationInFrames={Math.max(1, voiceoverDuration)}>
          <Audio
            src={getSource(voiceover.src)}
            volume={() => voiceover.volume ?? 1}
            playbackRate={(voiceover.playbackRate ?? 1) * filmSpeed} // Scaled by filmSpeed
          />
        </Sequence>
      )}
    </>
  );
};
