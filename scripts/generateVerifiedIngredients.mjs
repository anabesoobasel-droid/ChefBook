
import {
  mkdir,
  readFile,
  writeFile,
  unlink,
} from "node:fs/promises";

import path from "node:path";

const API_BASE = "https://www.themealdb.com/api/json/v1/1";

const OUTPUT_FILE = path.resolve(
  "src/data/verifiedIngredients.json"
);

const PROGRESS_FILE = path.resolve(
  "scripts/.ingredientVerificationProgress.json"
);

const MAX_ATTEMPTS = 5;
const REQUEST_DELAY_MS = 1200;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Load saved progress from previous runs
async function loadProgress() {
  try {
    const content = await readFile(PROGRESS_FILE, "utf8");
    const saved = JSON.parse(content);

    if (saved.version === 1 && saved.results) {
      return saved.results;
    }

    return {};
  } catch {
    return {};
  }
}

// Save every confirmed result immediately
async function saveProgress(results) {
  await mkdir(path.dirname(PROGRESS_FILE), {
    recursive: true,
  });

  await writeFile(
    PROGRESS_FILE,
    JSON.stringify(
      {
        version: 1,
        updatedAt: new Date().toISOString(),
        results,
      },
      null,
      2
    ),
    "utf8"
  );
}

// Read Retry-After header if provided
function getRetryAfterMs(response) {
  const value = response.headers.get("retry-after");

  if (!value) return 0;

  const seconds = Number(value);

  if (Number.isFinite(seconds)) {
    return seconds * 1000;
  }

  const date = Date.parse(value);

  if (!Number.isNaN(date)) {
    return Math.max(0, date - Date.now());
  }

  return 0;
}

// Fetch with careful retry handling
async function fetchJsonWithRetry(url) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let response;

    try {
      response = await fetch(url, {
        signal: AbortSignal.timeout(20000),
      });
    } catch (error) {
      lastError = error;

      if (attempt === MAX_ATTEMPTS) {
        break;
      }

      const waitMs = Math.min(
        30000,
        2000 * 2 ** (attempt - 1)
      );

      console.log(
        `Connection issue. Retrying in ${Math.ceil(waitMs / 1000)} seconds...`
      );

      await delay(waitMs);
      continue;
    }

    if (response.status === 429) {
      lastError = new Error("HTTP 429 - Too Many Requests");

      if (attempt === MAX_ATTEMPTS) {
        break;
      }

      const exponentialDelay =
        15000 * 2 ** (attempt - 1);

      const serverDelay = getRetryAfterMs(response);

      const waitMs = Math.max(
        exponentialDelay,
        serverDelay
      );

      console.warn(
        `API rate limit reached. Retrying in ${Math.ceil(waitMs / 1000)} seconds...`
      );

      await delay(waitMs);
      continue;
    }

    if (!response.ok) {
      lastError = new Error(`HTTP ${response.status}`);

      if (response.status >= 500 && attempt < MAX_ATTEMPTS) {
        await delay(3000 * attempt);
        continue;
      }

      throw lastError;
    }

    return await response.json();
  }

  throw lastError || new Error("Request failed.");
}

function normalizeIngredients(data) {
  return [
    ...new Map(
      data
        .map((item) => item?.strIngredient?.trim())
        .filter(Boolean)
        .map((name) => [name.toLowerCase(), name])
    ).values(),
  ];
}

async function main() {
  console.log("Loading TheMealDB ingredient list...");

  const listData = await fetchJsonWithRetry(
    `${API_BASE}/list.php?i=list`
  );

  if (!Array.isArray(listData.meals)) {
    throw new Error("Invalid ingredient list.");
  }

  const ingredients = normalizeIngredients(listData.meals);

  console.log(`Found ${ingredients.length} ingredients.`);

  const results = await loadProgress();

  const alreadyChecked = ingredients.filter(
    (name) =>
      typeof results[name.toLowerCase()] === "boolean"
  ).length;

  console.log(`Already checked: ${alreadyChecked}`);
  console.log(
    `Remaining: ${ingredients.length - alreadyChecked}`
  );

  let completed = alreadyChecked;

  // One request at a time to reduce API rate limiting
  for (const ingredient of ingredients) {
    const key = ingredient.toLowerCase();

    // Skip previously confirmed results
    if (typeof results[key] === "boolean") {
      continue;
    }

    try {
      const apiName = ingredient
        .trim()
        .replace(/\s+/g, "_");

      const url =
        `${API_BASE}/filter.php?i=${encodeURIComponent(apiName)}`;

      const data = await fetchJsonWithRetry(url);

      let hasRecipes;

      if (Array.isArray(data.meals)) {
        hasRecipes = data.meals.length > 0;
      } else if (data.meals === null) {
        hasRecipes = false;
      } else {
        throw new Error("Unexpected recipe API response.");
      }

      // Save the result immediately
      results[key] = hasRecipes;

      await saveProgress(results);

      completed++;

      console.log(
        `[${completed}/${ingredients.length}] ${ingredient} - ${
          hasRecipes ? "HAS RECIPES" : "NO RECIPES"
        }`
      );

      await delay(REQUEST_DELAY_MS);
    } catch (error) {
      // Save completed results before stopping
      await saveProgress(results);

      console.error(`\nStopped while checking: ${ingredient}`);
      console.error(error.message);

      console.log(
        "\nAll previously confirmed results have been saved."
      );

      console.log(
        "Run the same command again later to resume."
      );

      throw error;
    }
  }

  // Make sure every ingredient has a confirmed result
  const unfinished = ingredients.filter(
    (name) =>
      typeof results[name.toLowerCase()] !== "boolean"
  );

  if (unfinished.length > 0) {
    throw new Error(
      `${unfinished.length} ingredients remain unchecked.`
    );
  }

  // Keep only ingredients with at least one recipe
  const verifiedIngredients = ingredients.filter(
    (name) => results[name.toLowerCase()] === true
  );

  if (verifiedIngredients.length === 0) {
    throw new Error("No verified ingredients found.");
  }

  await mkdir(path.dirname(OUTPUT_FILE), {
    recursive: true,
  });

  await writeFile(
    OUTPUT_FILE,
    JSON.stringify(verifiedIngredients, null, 2),
    "utf8"
  );

  // Remove temporary progress after successful completion
  await unlink(PROGRESS_FILE).catch(() => {});

  console.log("\n====================================");
  console.log("VERIFICATION COMPLETED!");
  console.log(`Total ingredients: ${ingredients.length}`);
  console.log(`With recipes: ${verifiedIngredients.length}`);
  console.log(
    `Without recipes: ${ingredients.length - verifiedIngredients.length}`
  );
  console.log(`Saved to: ${OUTPUT_FILE}`);
  console.log("====================================");
}

main().catch((error) => {
  console.error("\nGeneration stopped:", error.message);
  process.exitCode = 1;
});
