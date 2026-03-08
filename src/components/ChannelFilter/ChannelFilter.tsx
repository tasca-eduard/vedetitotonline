"use client";

import type { Category } from "@/lib/types";
import styles from "./ChannelFilter.module.css";

interface ChannelFilterProps {
  categories: Category[];
  activeCategory: string;
  searchQuery: string;
  onCategoryChange: (category: string) => void;
  onSearchChange: (query: string) => void;
}

export function ChannelFilter({
  categories,
  activeCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
}: ChannelFilterProps) {
  return (
    <div className={styles.filterContainer}>
      <input
        type="text"
        className={styles.searchInput}
        placeholder="Caută canal..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className={styles.categories}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`${styles.categoryTab} ${
              activeCategory === cat.id ? styles.categoryTabActive : ""
            }`}
            onClick={() => onCategoryChange(cat.id)}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
