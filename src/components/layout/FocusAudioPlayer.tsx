import React from 'react';
import { Play, Pause, Volume2, VolumeX, Music, CloudRain, Coffee, ChevronDown } from 'lucide-react';
import { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover';
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from '@ui-sdk/react/slider';
import { usePomodoro, AUDIO_TRACKS, type AudioTrackId } from '@/context/PomodoroContext';
import { cn } from '@/lib/utils';

export const FocusAudioPlayer: React.FC = () => {
  const {
    activeAudioTrack,
    isAudioPlaying,
    toggleAudio,
    setAudioTrack,
    audioVolume,
    setAudioVolume,
  } = usePomodoro();

  const trackIcons: Record<AudioTrackId, React.ReactNode> = {
    lofi: <Music className="w-3.5 h-3.5" aria-hidden="true" />,
    rain: <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />,
    cafe: <Coffee className="w-3.5 h-3.5" aria-hidden="true" />,
  };

  return (
    <div className="fixed bottom-20 right-3 md:bottom-4 md:right-4 z-40">
      <Popover>
        {/* A single puck: the old pill was 220 px wide and sat on top of task rows and chips. */}
        <PopoverTrigger
          aria-label="Ambient sound"
          className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface p-0 text-text-secondary shadow-lg backdrop-blur-md transition-colors duration-200 ease-out hover:text-text-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {trackIcons[activeAudioTrack]}
          {isAudioPlaying && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-surface" />
          )}
        </PopoverTrigger>

        <PopoverContent
          side="top"
          align="end"
          sideOffset={8}
          className="z-50 w-72 max-w-[calc(100vw-24px)] gap-0 rounded-2xl border border-border bg-surface p-2.5 text-text-primary shadow-lg backdrop-blur-md transition-[opacity,scale] duration-150 data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95"
        >
          <PopoverTitle className="sr-only">Ambient sound</PopoverTitle>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleAudio}
              className={cn(
                'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-accent-foreground shadow-xs transition-colors duration-200 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                isAudioPlaying ? 'bg-accent' : 'bg-accent/80 hover:bg-accent'
              )}
              aria-label={isAudioPlaying ? 'Pause ambient sound' : 'Play ambient sound'}
            >
              {isAudioPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
            </button>

            <span className="flex min-w-0 flex-1 items-center gap-1.5 text-xs font-bold text-text-primary">
              <span className="shrink-0 text-secondary">{trackIcons[activeAudioTrack]}</span>
              <span className="truncate font-sans">{AUDIO_TRACKS[activeAudioTrack].name}</span>
            </span>

            <PopoverClose
              aria-label="Close ambient sound controls"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-text-secondary transition-colors duration-200 ease-out hover:bg-background hover:text-text-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </PopoverClose>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 border-t border-border pt-3">
            <SegmentedControl
              value={activeAudioTrack}
              onValueChange={(value) => setAudioTrack(value as AudioTrackId)}
              aria-label="Ambient sound track"
              className="relative grid grid-cols-3 gap-1.5 border-0 bg-transparent p-0"
            >
              <SegmentedControlIndicator className="hidden" />
              {(Object.keys(AUDIO_TRACKS) as AudioTrackId[]).map((id) => (
                <SegmentedControlItem
                  key={id}
                  value={id}
                  className="flex h-auto cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-border bg-background p-2 text-[11px] font-bold text-text-secondary transition-colors duration-200 ease-out hover:bg-surface hover:text-text-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 data-checked:border-primary data-checked:bg-primary/10 data-checked:text-primary"
                >
                  {trackIcons[id]}
                  <span className="capitalize">{id}</span>
                </SegmentedControlItem>
              ))}
            </SegmentedControl>

            <div className="flex items-center gap-2 px-1">
              <button
                type="button"
                onClick={() => setAudioVolume(audioVolume === 0 ? 0.5 : 0)}
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors duration-200 ease-out hover:bg-background hover:text-text-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                title={audioVolume === 0 ? 'Unmute' : 'Mute'}
                aria-label={audioVolume === 0 ? 'Unmute ambience' : 'Mute ambience'}
              >
                {audioVolume === 0 ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
              <Slider
                min={0}
                max={100}
                step={5}
                value={Math.round(audioVolume * 100)}
                onValueChange={(value) => setAudioVolume(value / 100)}
                aria-label="Ambient audio volume"
                className="min-w-0 flex-1 gap-0"
              >
                <SliderControl className="flex h-6 w-full cursor-pointer items-center">
                  <SliderTrack className="relative h-1.5 w-full rounded-full bg-border">
                    <SliderIndicator className="h-full rounded-full bg-primary" />
                    <SliderThumb
                      aria-label="Ambient audio volume"
                      className="h-3.5 w-3.5 rounded-full border border-primary bg-surface shadow-xs focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2"
                    />
                  </SliderTrack>
                </SliderControl>
              </Slider>
              <span className="w-7 shrink-0 text-right text-[11px] font-semibold tabular-nums text-text-secondary">
                {Math.round(audioVolume * 100)}%
              </span>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
