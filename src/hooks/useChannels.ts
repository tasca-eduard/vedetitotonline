"use client";

import { useState, useMemo, useCallback } from "react";
import type { Channel, Category } from "@/lib/types";

interface UseChannelsReturn {
  filteredChannels: Channel[];
  activeCategory: string;
  searchQuery: string;
  setActiveCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
}

export function useChannels(
  channels: Channel[],
  categories: Category[]
): UseChannelsReturn {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSetCategory = useCallback((category: string) => {
    setActiveCategory(category);
  }, []);

  const handleSetSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const filteredChannels = useMemo(() => {
    let result = channels;

    if (activeCategory !== "all") {
      result = result.filter((ch) => ch.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((ch) => ch.name.toLowerCase().includes(q));
    }

    return result;
  }, [channels, activeCategory, searchQuery]);

  return {
    filteredChannels,
    activeCategory,
    searchQuery,
    setActiveCategory: handleSetCategory,
    setSearchQuery: handleSetSearch,
  };
}
