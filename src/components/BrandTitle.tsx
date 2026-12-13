"use client";

import React from "react";

interface BrandTextProps {
  text: string;
  className?: string;
}

/**
 * 텍스트 내의 'W', 'S', 'Y' (대소문자 무관)에 브랜드 시그니처 컬러(#E09F3E)를 자동으로 적용하는 컴포넌트입니다.
 */
export function BrandStyledText({ text, className = "" }: BrandTextProps) {
  // Regex splitting by W, S, Y, w, s, y while keeping delimiters
  const parts = text.split(/([WSYwsy])/g);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (/^[WSYwsy]$/.test(part)) {
          return (
            <span key={index} className="text-[#E09F3E] font-semibold">
              {part}
            </span>
          );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
}
