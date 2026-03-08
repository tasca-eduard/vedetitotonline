export interface Category {
  id: string;
  label: string;
  icon: string;
}

export interface Channel {
  id: string;
  name: string;
  category: string;
  streamUrl: string;
  logoText: string;
  logoShape: "square" | "circle" | "diamond";
  logoColor: string;
  needsProxy: boolean;
  fallbackUrls: string[];
  httpOnly: boolean;
}

export interface ChannelsData {
  version: number;
  updated: string;
  categories: Category[];
  channels: Channel[];
}
