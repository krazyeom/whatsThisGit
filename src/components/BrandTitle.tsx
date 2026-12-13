"use client";

import React from "react";

interface BrandTextProps {
  text: string;
  className?: string;
  accentClassName?: string;
}

/**
 * 텍스트 내의 'W', 'S', 'Y' (대소문자 무관)에 프로젝트 테마 엑센트 컬러를 자동으로 적용하는 컴포넌트입니다.
 */
export function BrandStyledText({
  text,
  className = "",
  accentClassName = "text-emerald-400 font-semibold",
}: BrandTextProps) {
  const parts = text.split(/([WSYwsy])/g);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (/^[WSYwsy]$/.test(part)) {
          return (
            <span key={index} className={accentClassName}>
              {part}
            </span>
          );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
}
