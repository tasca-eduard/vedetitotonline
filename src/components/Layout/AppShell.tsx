"use client";

import { useCallback, useEffect, useState } from "react";
import type { Channel, ChannelsData } from "@/lib/types";
import { usePlayer } from "@/hooks/usePlayer";
import { useChannels } from "@/hooks/useChannels";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Player } from "@/components/Player/Player";
import { ChannelFilter } from "@/components/ChannelFilter/ChannelFilter";
import { ChannelList } from "@/components/ChannelList/ChannelList";
import styles from "./AppShell.module.css";

interface AppShellProps {
  data: ChannelsData;
}

export function AppShell({ data }: AppShellProps) {
  const { categories, channels } = data;
  const [lastChannelId, setLastChannelId] = useLocalStorage<string | null>(
    "vtt_lastChannel",
    null
  );
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [offlineChannels, setOfflineChannels] = useState<Set<string>>(
    new Set()
  );

  const player = usePlayer();
  const channelFilter = useChannels(channels, categories);

  const handleChannelSelect = useCallback(
    (channel: Channel) => {
      setActiveChannel(channel);
      setLastChannelId(channel.id);
      player.loadChannel(channel);
    },
    [player, setLastChannelId]
  );

  // Mark channel as offline when player errors
  useEffect(() => {
    if (player.hasError && activeChannel) {
      setOfflineChannels((prev) => new Set(prev).add(activeChannel.id));
    }
  }, [player.hasError, activeChannel]);

  // Restore last channel on mount
  useEffect(() => {
    if (lastChannelId && channels.length > 0) {
      const channel = channels.find((ch) => ch.id === lastChannelId);
      if (channel) {
        setActiveChannel(channel);
        player.loadChannel(channel);
      }
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.shell}>
      <div className={styles.main}>
        <Player
          videoRef={player.videoRef}
          isMuted={player.isMuted}
          volume={player.volume}
          isLoading={player.isLoading}
          hasError={player.hasError}
          errorMessage={player.errorMessage}
          hasChannel={activeChannel !== null}
          toggleMute={player.toggleMute}
          setVolume={player.setVolume}
        />
      </div>
      <div className={styles.sidebar}>
        <div className={styles.header}>
          <span className={styles.logo}>
            vedeti<span className={styles.logoAccent}>tot</span>.online
          </span>
          <span className={styles.channelCount}>
            {channelFilter.filteredChannels.length} canale
          </span>
        </div>
        <ChannelFilter
          categories={categories}
          activeCategory={channelFilter.activeCategory}
          searchQuery={channelFilter.searchQuery}
          onCategoryChange={channelFilter.setActiveCategory}
          onSearchChange={channelFilter.setSearchQuery}
        />
        <ChannelList
          channels={channelFilter.filteredChannels}
          categories={categories}
          activeChannelId={activeChannel?.id ?? null}
          offlineChannels={offlineChannels}
          onChannelSelect={handleChannelSelect}
        />
      </div>
    </div>
  );
}
