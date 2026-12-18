"use client";

interface BlurTextProps {
  text: string;
  className?: string;
  delayStepMs?: number;
}

export default function BlurText({
  text,
  className = "",
  delayStepMs = 55,
}: BlurTextProps) {
  const words = text.split(" ");
  return (
    <span className={`rb-blur-text ${className}`.trim()}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="rb-blur-word"
          style={{ animationDelay: `${idx * delayStepMs}ms` }}
        >
          {word}
          {idx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}
