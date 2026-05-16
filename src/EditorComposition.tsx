import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion';
import { EditorProps } from './schema';
import { IntroOutro } from './IntroOutro';
import { VideoSequence } from './VideoSequence';
import { AudioTracks } from './AudioTracks';
import { CaptionsDisplay } from './CaptionsDisplay';

export const EditorComposition: React.FC<EditorProps & { videoMetadata?: Record<string, { durationInSeconds: number }> }> = ({
  introText,
  introDurationInFrames,
  outroText,
  outroDurationInFrames,
  filmSpeed,
  videos,
  captionsSrc,
  backgroundMusic,
  voiceover,
  videoMetadata = {},
}) => {
  const { fps } = useVideoConfig();
  
  const totalVideoDuration = useMemo(() => {
    let total = 0;
    for (let i = 0; i < videos.length; i++) {
      const v = videos[i];
      const meta = videoMetadata[v.src] || { durationInSeconds: 5 };
      const start = v.trimStartInSeconds ?? 0;
      const end = v.trimEndInSeconds ?? meta.durationInSeconds;
      const actualDuration = Math.max(0, end - start);
      const scaledDuration = Math.floor((actualDuration * fps) / (v.playbackRate * filmSpeed));
      
      total += scaledDuration;
      if (i < videos.length - 1 && v.transition !== 'none') {
         total -= v.transitionDurationInFrames;
      }
    }
    return Math.max(1, total);
  }, [videos, videoMetadata, filmSpeed, fps]);

  const voiceoverStart = introDurationInFrames;
  const voiceoverDuration = totalVideoDuration;

  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      {introDurationInFrames > 0 && (
        <Sequence  durationInFrames={introDurationInFrames}>
          <IntroOutro text={introText} />
        </Sequence>
      )}
      
      {videos.length > 0 && (
        <Sequence from={introDurationInFrames} durationInFrames={totalVideoDuration}>
          <VideoSequence videos={videos} filmSpeed={filmSpeed} metadata={videoMetadata} />
          {captionsSrc && <CaptionsDisplay src={captionsSrc} filmSpeed={filmSpeed} />}
        </Sequence>
      )}

      {outroDurationInFrames > 0 && (
        <Sequence from={introDurationInFrames + totalVideoDuration} durationInFrames={outroDurationInFrames}>
          <IntroOutro text={outroText} />
        </Sequence>
      )}

      <AudioTracks
        backgroundMusic={backgroundMusic}
        voiceover={voiceover}
        voiceoverStart={voiceoverStart}
        voiceoverDuration={voiceoverDuration}
        filmSpeed={filmSpeed}
      />
    </AbsoluteFill>
  );
};
