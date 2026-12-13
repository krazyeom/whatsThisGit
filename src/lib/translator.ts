/**
 * 텍스트가 이미 한국어 위주로 작성되어 있는지 판별합니다.
 */
export function isAlreadyKorean(text: string): boolean {
  if (!text) return false;
  // 한글 음절 및 자모 개수 카운트
  const koreanMatches = text.match(/[\uAC00-\uD7A3]/g);
  const koreanCount = koreanMatches ? koreanMatches.length : 0;
  // 글자 중 한글이 20% 이상이면 한국어 문서로 간주
  return koreanCount / text.replace(/\s+/g, "").length > 0.2;
}

/**
 * 외국어(영어, 일본어, 중국어 등) 텍스트를 한국어로 번역합니다.
 */
export async function translateToKorean(text: string): Promise<{ translated: string; original: string }> {
  if (!text || !text.trim()) {
    return { translated: "", original: text };
  }

  const clean = text.trim();
  if (isAlreadyKorean(clean)) {
    return { translated: clean, original: clean };
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ko&dt=t&q=${encodeURIComponent(
      clean.slice(0, 2000)
    )}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
    });

    if (!res.ok) {
      return { translated: clean, original: clean };
    }

    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const translatedParts = data[0].map((part: any) => part[0]).filter(Boolean);
      const translated = translatedParts.join("").trim();
      return {
        translated: translated || clean,
        original: clean,
      };
    }
  } catch (error) {
    console.warn("Translation failed, returning original:", error);
  }

  return { translated: clean, original: clean };
}

/**
 * 텍스트 배열을 병렬로 한국어 번역합니다.
 */
export async function translateListToKorean(items: string[]): Promise<string[]> {
  if (!items || items.length === 0) return [];

  const promises = items.map(async (item) => {
    const res = await translateToKorean(item);
    return res.translated;
  });

  return Promise.all(promises);
}
