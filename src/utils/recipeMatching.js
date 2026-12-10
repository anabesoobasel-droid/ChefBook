
import {
  searchRecipesByIngredient,
  getRecipeDetails,
} from "../services/recipeAPI";

const CACHE_DURATION = 12 * 60 * 60 * 1000;
const REQUEST_DELAY = 300;
const MAX_RECIPE_DETAILS = 40;

const SEARCH_CACHE_PREFIX = "chefbook_smart_search_";
const DETAILS_CACHE_PREFIX = "chefbook_smart_details_";

const INGREDIENT_SINGULARS = {
  tomatoes: "tomato",
  potatoes: "potato",
  onions: "onion",
  mushrooms: "mushroom",
  carrots: "carrot",
  peppers: "pepper",
  strawberries: "strawberry",
  blueberries: "blueberry",
  raspberries: "raspberry",
  blackberries: "blackberry",
  olives: "olive",
  peas: "pea",
  beans: "bean",
  eggs: "egg",
  walnuts: "walnut",
  almonds: "almond",
  chillies: "chilli",
  chilies: "chilli",
};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function normalizeIngredientName(value) {
  if (!value) return "";

  const normalized = String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return INGREDIENT_SINGULARS[normalized] || normalized;
}

function readCache(key) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));

    if (
      !saved ||
      typeof saved.savedAt !== "number" ||
      Date.now() - saved.savedAt > CACHE_DURATION
    ) {
      return null;
    }

    return saved.data ?? null;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        savedAt: Date.now(),
        data,
      })
    );
  } catch (error) {
    console.warn("Could not save recipe matching cache:", error);
  }
}

async function requestWithRetry(request) {
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await request();
    } catch (error) {
      lastError = error;

      if (attempt === 3) break;

      await delay(1200 * attempt);
    }
  }

  throw lastError || new Error("Recipe request failed.");
}

async function getIngredientSearchResults(
  ingredient,
  forceRefresh
) {
  const key =
    SEARCH_CACHE_PREFIX +
    encodeURIComponent(normalizeIngredientName(ingredient));

  if (!forceRefresh) {
    const cached = readCache(key);

    if (Array.isArray(cached)) {
      return {
        data: cached,
        fromCache: true,
      };
    }
  }

  const results = await requestWithRetry(() =>
    searchRecipesByIngredient(ingredient)
  );

  const safeResults = Array.isArray(results) ? results : [];

  writeCache(key, safeResults);

  return {
    data: safeResults,
    fromCache: false,
  };
}

async function getCachedRecipeDetails(recipeId, forceRefresh) {
  const key = DETAILS_CACHE_PREFIX + String(recipeId);

  if (!forceRefresh) {
    const cached = readCache(key);

    if (cached) {
      return {
        data: cached,
        fromCache: true,
      };
    }
  }

  const details = await requestWithRetry(() =>
    getRecipeDetails(recipeId)
  );

  if (details) {
    writeCache(key, details);
  }

  return {
    data: details,
    fromCache: false,
  };
}

function getRecipeIngredients(recipe) {
  const result = [];
  const seen = new Set();

  for (let i = 1; i <= 20; i++) {
    const ingredient = recipe?.[`strIngredient${i}`]?.trim();

    if (!ingredient) continue;

    const key = normalizeIngredientName(ingredient);

    if (!key || seen.has(key)) continue;

    seen.add(key);
    result.push(ingredient);
  }

  return result;
}

function cleanAndUniqueIngredients(ingredients) {
  const unique = new Map();

  (Array.isArray(ingredients) ? ingredients : []).forEach((item) => {
    const name = String(item ?? "").trim();
    const key = normalizeIngredientName(name);

    if (key && !unique.has(key)) {
      unique.set(key, name);
    }
  });

  return [...unique.values()];
}

function selectBalancedCandidates(candidateList, limit) {
  if (candidateList.length <= limit) {
    return candidateList;
  }

  const groups = new Map();

  candidateList.forEach((candidate) => {
    const overlapCount =
      candidate.matchedInputIngredients.size;

    if (!groups.has(overlapCount)) {
      groups.set(overlapCount, []);
    }

    groups.get(overlapCount).push(candidate);
  });

  const overlapLevels = [...groups.keys()].sort(
    (a, b) => b - a
  );

  if (overlapLevels.length === 0) {
    return candidateList.slice(0, limit);
  }

  const selected = [];
  const selectedIds = new Set();

  function addCandidate(candidate) {
    if (selected.length >= limit) return;

    const id = String(candidate.meal.idMeal);

    if (selectedIds.has(id)) return;

    selectedIds.add(id);
    selected.push(candidate);
  }

  const highestOverlapGroup = groups.get(overlapLevels[0]);

  const primarySlots = Math.min(
    highestOverlapGroup.length,
    Math.ceil(limit * 0.65)
  );

  highestOverlapGroup
    .slice(0, primarySlots)
    .forEach(addCandidate);

  const lowerGroups = overlapLevels
    .slice(1)
    .map((level) => groups.get(level));

  const positions = lowerGroups.map(() => 0);

  let addedInRound = true;

  while (selected.length < limit && addedInRound) {
    addedInRound = false;

    for (let i = 0; i < lowerGroups.length; i++) {
      if (selected.length >= limit) break;

      const candidate = lowerGroups[i][positions[i]];

      if (candidate) {
        addCandidate(candidate);
        positions[i]++;
        addedInRound = true;
      }
    }
  }

  candidateList.forEach(addCandidate);

  return selected;
}

export async function runRecipeMatching(
  ingredients,
  {
    mode = "smart",
    forceRefresh = false,
    onProgress,
  } = {}
) {
  const selectedIngredients =
    cleanAndUniqueIngredients(ingredients);

  if (selectedIngredients.length === 0) {
    return {
      recipes: [],
      truncatedCount: 0,
      skippedDetails: 0,
      searchedIngredients: 0,
      totalCandidates: 0,
    };
  }

  const selectedKeys = selectedIngredients.map(
    normalizeIngredientName
  );

  const candidates = new Map();

  // --------------------------------------
  // 1. Search for recipes using each ingredient
  // --------------------------------------

  for (let i = 0; i < selectedIngredients.length; i++) {
    const ingredient = selectedIngredients[i];

    onProgress?.({
      stage: "search",
      current: i + 1,
      total: selectedIngredients.length,
      message: `Searching recipes with ${ingredient}...`,
    });

    const { data, fromCache } =
      await getIngredientSearchResults(
        ingredient,
        forceRefresh
      );

    data.forEach((recipe) => {
      const id = recipe?.idMeal;

      if (!id) return;

      if (!candidates.has(String(id))) {
        candidates.set(String(id), {
          meal: recipe,
          matchedInputIngredients: new Set(),
        });
      }

      candidates
        .get(String(id))
        .matchedInputIngredients.add(
          normalizeIngredientName(ingredient)
        );
    });

    if (!fromCache && i < selectedIngredients.length - 1) {
      await delay(REQUEST_DELAY);
    }
  }

  const candidateList = [...candidates.values()];

  // --------------------------------------
  // 2. Rank candidates
  // --------------------------------------

  candidateList.sort((a, b) => {
    return (
      b.matchedInputIngredients.size -
      a.matchedInputIngredients.size
    );
  });

  const totalCandidates = candidateList.length;

  const recipesToAnalyze = selectBalancedCandidates(
    candidateList,
    MAX_RECIPE_DETAILS
  );

  const truncatedCount = Math.max(
    0,
    totalCandidates - recipesToAnalyze.length
  );

  // --------------------------------------
  // 3. Analyze actual recipe ingredients
  // --------------------------------------

  const pantryKeys = new Set(selectedKeys);

  const analyzedRecipes = [];
  let skippedDetails = 0;

  for (let i = 0; i < recipesToAnalyze.length; i++) {
    const candidate = recipesToAnalyze[i];
    const recipeId = candidate.meal.idMeal;

    onProgress?.({
      stage: "details",
      current: i + 1,
      total: recipesToAnalyze.length,
      message: `Analyzing recipe ${i + 1} of ${recipesToAnalyze.length}...`,
    });

    try {
      const { data: details, fromCache } =
        await getCachedRecipeDetails(
          recipeId,
          forceRefresh
        );

      if (!details) {
        skippedDetails++;
        continue;
      }

      const recipeIngredients = getRecipeIngredients(details);

      if (recipeIngredients.length === 0) {
        skippedDetails++;
        continue;
      }

      const recipeIngredientKeys = new Set(
        recipeIngredients.map(normalizeIngredientName)
      );

      // --------------------------------------
      // EXACT MODE FIX
      // Check the real recipe details instead
      // of requiring a match in every API list.
      // --------------------------------------

      if (mode === "exact") {
        const containsEverySelectedIngredient =
          selectedKeys.every((key) =>
            recipeIngredientKeys.has(key)
          );

        if (!containsEverySelectedIngredient) {
          if (!fromCache) await delay(REQUEST_DELAY);
          continue;
        }
      }

      const availableIngredients = recipeIngredients.filter(
        (ingredient) =>
          pantryKeys.has(normalizeIngredientName(ingredient))
      );

      const missingIngredients = recipeIngredients.filter(
        (ingredient) =>
          !pantryKeys.has(normalizeIngredientName(ingredient))
      );

      const availableCount = availableIngredients.length;
      const totalIngredients = recipeIngredients.length;

      const matchPercent = Math.round(
        (availableCount / totalIngredients) * 100
      );

      if (mode === "smart" && availableCount === 0) {
        if (!fromCache) await delay(REQUEST_DELAY);
        continue;
      }

      analyzedRecipes.push({
        ...details,

        availableIngredients,
        missingIngredients,
        recipeIngredients,

        availableCount,
        totalIngredients,
        matchPercent,

        matchedInputIngredients: [
          ...candidate.matchedInputIngredients,
        ],
      });

      if (!fromCache) {
        await delay(REQUEST_DELAY);
      }
    } catch (error) {
      console.warn(
        `Could not analyze recipe ${recipeId}:`,
        error
      );

      skippedDetails++;
    }
  }

  // --------------------------------------
  // 4. Sort analyzed recipes
  // --------------------------------------

  analyzedRecipes.sort((a, b) => {
    if (b.matchPercent !== a.matchPercent) {
      return b.matchPercent - a.matchPercent;
    }

    if (b.availableCount !== a.availableCount) {
      return b.availableCount - a.availableCount;
    }

    if (
      a.missingIngredients.length !==
      b.missingIngredients.length
    ) {
      return (
        a.missingIngredients.length -
        b.missingIngredients.length
      );
    }

    return String(a.strMeal || "").localeCompare(
      String(b.strMeal || "")
    );
  });

  onProgress?.({
    stage: "complete",
    current: recipesToAnalyze.length,
    total: recipesToAnalyze.length,
    message: "Recipe matching completed.",
  });

  return {
    recipes: analyzedRecipes,
    truncatedCount,
    skippedDetails,
    searchedIngredients: selectedIngredients.length,
    totalCandidates,
    analyzedCandidates: recipesToAnalyze.length,
  };
}
