import { AppShell } from "@/components/Layout/AppShell";
import channelsData from "@/data/channels.json";
import type { ChannelsData } from "@/lib/types";

export default function Home() {
  console.log(1)
  return <AppShell data={channelsData as ChannelsData} />;
}
