"use client";

import type { Channel, Category } from "@/lib/types";
import styles from "./ChannelList.module.css";

interface ChannelListProps {
  channels: Channel[];
  categories: Category[];
  activeChannelId: string | null;
  offlineChannels: Set<string>;
  onChannelSelect: (channel: Channel) => void;
}

export function ChannelList({
  channels,
  categories,
  activeChannelId,
  offlineChannels,
  onChannelSelect,
}: ChannelListProps) {
  if (channels.length === 0) {
    return (
      <div className={styles.listContainer}>
        <div className={styles.emptyState}>Niciun canal găsit</div>
      </div>
    );
  }

  const getCategoryLabel = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.label ?? categoryId;
  };

  return (
    <div className={styles.listContainer}>
      {channels.map((channel) => {
        const isActive = channel.id === activeChannelId;
        const isOffline = offlineChannels.has(channel.id);

        const logoClass = `${styles.logo} ${
          channel.logoShape === "circle"
            ? styles.logoCircle
            : channel.logoShape === "diamond"
            ? styles.logoDiamond
            : styles.logoSquare
        }`;

        return (
          <button
            key={channel.id}
            className={`${styles.channelItem} ${
              isActive ? styles.channelItemActive : ""
            } ${isOffline ? styles.channelItemOffline : ""}`}
            onClick={() => onChannelSelect(channel)}
            title={isOffline ? "Canal indisponibil momentan" : channel.name}
          >
            <div
              className={logoClass}
              style={{ backgroundColor: channel.logoColor }}
            >
              <span>{channel.logoText}</span>
            </div>
            <div className={styles.channelInfo}>
              <div className={styles.channelName}>{channel.name}</div>
              <div className={styles.channelCategory}>
                {getCategoryLabel(channel.category)}
              </div>
            </div>
            {isActive && <span className={styles.nowPlaying}>LIVE</span>}
            <div
              className={`${styles.statusDot} ${
                isOffline ? styles.statusOffline : styles.statusLive
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
