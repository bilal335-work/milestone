"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

interface AnimatedListProps<T> {
  items: T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number, isSelected: boolean) => ReactNode;
  className?: string;
}

export default function AnimatedList<T>({
  items,
  keyExtractor,
  renderItem,
  className = "",
}: AnimatedListProps<T>) {
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(items.length - 1, prev + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(0, prev - 1));
    }
  };

  return (
    <div
      className={`rb-animated-list ${className}`.trim()}
      onKeyDown={handleKeyDown}
    >
      {items.map((item, idx) => (
        <div
          key={keyExtractor(item)}
          className="rb-animated-list-item"
          style={{ animationDelay: `${80 + idx * 65}ms` }}
          onMouseEnter={() => setSelectedIndex(idx)}
          onMouseLeave={() => setSelectedIndex(-1)}
        >
          {renderItem(item, idx, selectedIndex === idx)}
        </div>
      ))}
    </div>
  );
}
