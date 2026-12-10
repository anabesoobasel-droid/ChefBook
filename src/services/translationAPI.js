const TRANSLATION_API =
  "https://api.mymemory.translated.net/get";

const TRANSLATION_CACHE_KEY =
  "chefbook_translation_cache_en_ar_v1";

const MAX_CHUNK_BYTES = 450;

// Shared queue for all translation requests.
let translationRequestQueue = Promise.resolve();

// ======================================
// ABORT ERROR
// ======================================

function createAbortError() {
  const error = new Error("Translation cancelled.");
  error.name = "AbortError";
  return error;
}

// ======================================
// READ TRANSLATION CACHE
// ======================================

function readTranslationCache() {
  try {
    const saved = localStorage.getItem(
      TRANSLATION_CACHE_KEY
    );

    if (!saved) return {};

    const parsed = JSON.parse(saved);

    return parsed && typeof parsed === "object"
      ? parsed
      : {};
  } catch {
    return {};
  }
}

// ======================================
// SAVE TRANSLATION CACHE
// ======================================

function saveTranslationCache(cache) {
  try {
    const entries = Object.entries(cache);

    const limitedEntries = entries.slice(-500);

    localStorage.setItem(
      TRANSLATION_CACHE_KEY,
      JSON.stringify(
        Object.fromEntries(limitedEntries)
      )
    );
  } catch (error) {
    console.warn(
      "Could not save translation cache:",
      error
    );
  }
}

// ======================================
// UTF-8 BYTE LENGTH
// ======================================

function getByteLength(value) {
  return new TextEncoder().encode(value).length;
}

// ======================================
// SPLIT LONG TEXT
// ======================================

function splitTextIntoChunks(text) {
  const words = String(text)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const chunks = [];
  let currentChunk = "";

  words.forEach((word) => {
    const candidate = currentChunk
      ? `${currentChunk} ${word}`
      : word;

    if (
      currentChunk &&
      getByteLength(candidate) > MAX_CHUNK_BYTES
    ) {
      chunks.push(currentChunk);
      currentChunk = word;
    } else {
      currentChunk = candidate;
    }
  });

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

// ======================================
// DECODE API TEXT
// ======================================

function decodeTranslation(value) {
  return String(value ?? "")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

// ======================================
// SEND REQUEST THROUGH SHARED QUEUE
// ======================================

function requestTranslation(text, signal) {
  const queuedRequest = translationRequestQueue.then(
    async () => {
      if (signal?.aborted) {
        throw createAbortError();
      }

      const params = new URLSearchParams({
        q: text,
        langpair: "en|ar",
        mt: "1",
      });

      const response = await fetch(
        `${TRANSLATION_API}?${params.toString()}`,
        {
          method: "GET",
          signal,
        }
      );

      if (!response.ok) {
        throw new Error(
          `Translation request failed: ${response.status}`
        );
      }

      const data = await response.json();

      if (
        Number(data?.responseStatus) !== 200 ||
        !data?.responseData?.translatedText
      ) {
        throw new Error(
          data?.responseDetails ||
            "Translation service returned an invalid response."
        );
      }

      return decodeTranslation(
        data.responseData.translatedText
      );
    }
  );

  // Keep the queue alive even when one request fails.
  translationRequestQueue = queuedRequest.catch(
    () => undefined
  );

  return queuedRequest;
}

// ======================================
// TRANSLATE ONE ENGLISH TEXT
// ======================================

export async function translateTextToArabic(
  value,
  { signal } = {}
) {
  const originalText = String(value ?? "").trim();

  if (!originalText) {
    return originalText;
  }

  if (!/[a-z]/i.test(originalText)) {
    return originalText;
  }

  if (signal?.aborted) {
    throw createAbortError();
  }

  const cache = readTranslationCache();

  if (
    cache[originalText]?.translatedText
  ) {
    return cache[originalText].translatedText;
  }

  const chunks = splitTextIntoChunks(originalText);

  const translatedChunks = [];

  for (const chunk of chunks) {
    if (signal?.aborted) {
      throw createAbortError();
    }

    const translatedChunk = await requestTranslation(
      chunk,
      signal
    );

    translatedChunks.push(translatedChunk);
  }

  const translatedText = translatedChunks.join(" ");

  cache[originalText] = {
    translatedText,
    savedAt: Date.now(),
  };

  saveTranslationCache(cache);

  return translatedText;
}

// ======================================
// TRANSLATE MULTIPLE TEXTS
// ======================================

export async function translateTextsToArabic(
  values,
  { signal } = {}
) {
  if (!Array.isArray(values)) {
    return {
      texts: [],
      hadFailures: false,
    };
  }

  const translatedTexts = [];
  let hadFailures = false;

  for (const value of values) {
    const originalText = String(value ?? "");

    if (signal?.aborted) {
      throw createAbortError();
    }

    try {
      const translated = await translateTextToArabic(
        originalText,
        { signal }
      );

      translatedTexts.push(translated);
    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }

      console.warn(
        "Could not translate text:",
        originalText,
        error
      );

      translatedTexts.push(originalText);
      hadFailures = true;
    }
  }

  return {
    texts: translatedTexts,
    hadFailures,
  };
}