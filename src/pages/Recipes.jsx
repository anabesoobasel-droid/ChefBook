import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

import {
  ChefHat,
  Search,
  ArrowLeft,
  UtensilsCrossed,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  PackageCheck,
} from "lucide-react";

import FavoriteButton from "../components/FavoriteButton";
import { runRecipeMatching } from "../utils/recipeMatching";
import { useLanguage } from "../Context/LanguageContext";
import { translateTextsToArabic } from "../services/translationAPI";

import "./Recipes.css";

const RECIPES_STORAGE_KEY = "chefbook_smart_recipes_state_v1";
const RECIPES_SCROLL_KEY = "chefbook_recipes_scroll";
const LAST_VIEWED_RECIPE_KEY = "chefbook_last_viewed_recipe_v1";

const MATCH_FILTERS = [
  { value: 0, label: "All Matches" },
  { value: 25, label: "25%+" },
  { value: 50, label: "50%+" },
  { value: 70, label: "70%+" },
  { value: 90, label: "90%+" },
];

// ======================================
// ARABIC UI TRANSLATIONS
// ======================================

const RECIPES_AR = {
  "CHEFBOOK DISCOVERY": "اكتشف مع ChefBook",
  "Discover your": "اكتشف",
  "recipes.": "وصفاتك.",
  "Find the best recipes for the ingredients you already have. Cook something wonderful with what is in your kitchen.":
    "اعثر على أفضل الوصفات باستخدام المكونات المتوفرة لديك. حضّر وجبة رائعة مما يوجد في مطبخك.",
  "Continue where you left off": "تابع من حيث توقفت",
  "Continue Recipe": "متابعة الوصفة",
  "Your ingredients": "المكونات المتوفرة لديك",
  "ingredients selected": "مكونات محددة",
  "No ingredients selected yet": "لم يتم اختيار أي مكونات بعد",
  "Add ingredients to discover matching recipes.":
    "أضف المكونات لاكتشاف الوصفات المناسبة.",
  "Edit ingredients": "تعديل المكونات",
  "YOUR NEXT MEAL": "وجبتك القادمة",
  "Your best recipe matches": "أفضل الوصفات المطابقة لمكوناتك",
  "Exact ingredient matches": "الوصفات المطابقة تمامًا للمكونات",
  "Finding recipes for your ingredients...":
    "جارٍ البحث عن وصفات تناسب مكوناتك...",
  "Refresh": "تحديث",
  "Reset": "إعادة تعيين",
  "Smart Match": "المطابقة الذكية",
  "Exact Ingredients": "المكونات المطابقة تمامًا",
  "Minimum match": "نسبة التطابق",
  "Show recipes with at least this compatibility.":
    "اعرض الوصفات التي تحقق نسبة التطابق المحددة على الأقل.",
  "All Matches": "كل النتائج",
  "Analyzing recipe ingredients...": "جارٍ تحليل مكونات الوصفات...",
  "Finding delicious recipes...": "جارٍ البحث عن وصفات شهية...",
  "Please wait while we search your ingredients.":
    "يرجى الانتظار حتى نبحث عن وصفات باستخدام مكوناتك.",
  "Recipe analysis": "تحليل الوصفات",
  "Ingredient searches": "عمليات البحث عن المكونات",
  "Couldn't load recipes": "تعذر تحميل الوصفات",
  "Try again": "حاول مرة أخرى",
  "No ingredients selected": "لم يتم اختيار أي مكونات",
  "Add ingredients first to discover matching recipes.":
    "أضف المكونات أولًا لاكتشاف الوصفات المناسبة.",
  "Search with ingredients": "البحث باستخدام المكونات",
  "No matching recipes found": "لم يتم العثور على وصفات مطابقة",
  "No exact matches found": "لم يتم العثور على تطابق تام",
  "Try different ingredients or refresh the search.":
    "جرّب مكونات مختلفة أو أعد تحديث البحث.",
  "No recipe was found containing every selected ingredient. Try Smart Match to discover more options.":
    "لم يتم العثور على وصفة تحتوي على جميع المكونات المحددة. جرّب المطابقة الذكية لاكتشاف خيارات أكثر.",
  "Try Smart Match": "جرّب المطابقة الذكية",
  "No recipes meet this match level": "لا توجد وصفات تحقق نسبة التطابق هذه",
  "Try a lower percentage to see more matching recipes.":
    "جرّب نسبة أقل لعرض المزيد من الوصفات المطابقة.",
  "Show all matches": "عرض كل النتائج",
  "Ready to Cook": "جاهز للطهي",
  "All recipe ingredients are available in your kitchen.":
    "جميع مكونات الوصفة متوفرة في مطبخك.",
  "Almost Ready": "جاهز تقريبًا",
  "Recipes with 70% to 99% ingredient availability.":
    "وصفات تتوفر مكوناتها بنسبة تتراوح بين 70٪ و99٪.",
  "More Ingredients Needed": "تحتاج إلى مكونات إضافية",
  "Discover recipes that need more shopping before cooking.":
    "اكتشف وصفات تحتاج إلى شراء بعض المكونات قبل الطهي.",
  "Exact Ingredient Results": "نتائج التطابق التام للمكونات",
  "Recipes returned by every selected ingredient search.":
    "الوصفات التي ظهرت في نتائج البحث لكل مكون محدد.",
  "match": "تطابق",
  "Ready": "جاهز",
  "cuisine": "المطبخ",
  "You have": "متوفر لديك",
  "Missing": "ناقص",
  "View Recipe": "عرض الوصفة",
  "available": "متوفر",
  "more": "إضافي",
  "candidates were selected from": "مرشحًا تم اختيارها من أصل",
  "recipe(s) could not be analyzed.":
    " وصفة تعذر تحليلها.",
  "The": "تم تحليل",
  "of": "من",
  "International": "عالمي",
  "International cuisine": "مطبخ عالمي",
};

// ======================================
// STATIC TRANSLATION HELPER
// ======================================

function translateStaticText(value, isArabic) {
  if (!isArabic || !value) return value;

  return RECIPES_AR[value] || value;
}

// --------------------------------------
// INGREDIENT HELPERS
// --------------------------------------

function cleanIngredients(values) {
  const unique = new Map();

  (Array.isArray(values) ? values : []).forEach((ingredient) => {
    const name = String(ingredient ?? "").trim();

    if (name && !unique.has(name.toLowerCase())) {
      unique.set(name.toLowerCase(), name);
    }
  });

  return [...unique.values()];
}

function createIngredientKey(values) {
  return JSON.stringify(
    cleanIngredients(values)
      .map((item) => item.toLowerCase())
      .sort()
  );
}

// --------------------------------------
// VALIDATE SAVED PAGE STATE
// --------------------------------------

function isValidPageState(value) {
  return (
    value &&
    Array.isArray(value.ingredients) &&
    Array.isArray(value.recipes) &&
    typeof value.ingredientKey === "string" &&
    typeof value.hasLoaded === "boolean" &&
    ["smart", "exact"].includes(value.mode)
  );
}

// --------------------------------------
// READ SAVED RECIPES STATE
// --------------------------------------

function readSavedRecipes() {
  try {
    const saved = sessionStorage.getItem(RECIPES_STORAGE_KEY);

    if (!saved) return null;

    const parsed = JSON.parse(saved);

    if (!isValidPageState(parsed)) {
      return null;
    }

    const savedMinimumMatch = Number(parsed.minimumMatch);

    return {
      ...parsed,

      minimumMatch: MATCH_FILTERS.some(
        (filter) => filter.value === savedMinimumMatch
      )
        ? savedMinimumMatch
        : 0,

      truncatedCount: parsed.truncatedCount || 0,
      skippedDetails: parsed.skippedDetails || 0,
    };
  } catch {
    return null;
  }
}

// --------------------------------------
// READ LAST VIEWED RECIPE
// --------------------------------------

function readLastViewedRecipe() {
  try {
    const saved = sessionStorage.getItem(LAST_VIEWED_RECIPE_KEY);

    if (!saved) return null;

    const parsed = JSON.parse(saved);

    return parsed?.recipe?.idMeal ? parsed : null;
  } catch {
    return null;
  }
}

// --------------------------------------
// EMPTY PAGE STATE
// --------------------------------------

function createEmptyState() {
  return {
    ingredients: [],
    ingredientKey: "[]",
    recipes: [],
    hasLoaded: true,
    error: "",
    mode: "smart",
    minimumMatch: 0,
    truncatedCount: 0,
    skippedDetails: 0,
  };
}

// ======================================
// RECIPES PAGE
// ======================================

function Recipes() {
  const location = useLocation();
  const navigate = useNavigate();

  const { isArabic, translateIngredient } = useLanguage();

  const scrollRestored = useRef(false);
  const forceRefreshRef = useRef(false);

  const incomingIngredients = Array.isArray(location.state?.ingredients)
    ? cleanIngredients(location.state.ingredients)
    : null;

  // --------------------------------------
  // INITIAL PAGE STATE
  // --------------------------------------

  const [pageState, setPageState] = useState(() => {
    const returnedSnapshot = location.state?.recipesReturnSnapshot;

    if (isValidPageState(returnedSnapshot)) {
      return returnedSnapshot;
    }

    const saved = readSavedRecipes();

    if (incomingIngredients !== null) {
      const newKey = createIngredientKey(incomingIngredients);

      if (saved?.ingredientKey === newKey) {
        return {
          ...saved,
          ingredients: incomingIngredients,
        };
      }

      return {
        ...createEmptyState(),
        ingredients: incomingIngredients,
        ingredientKey: newKey,
        hasLoaded: incomingIngredients.length === 0,
      };
    }

    return saved || createEmptyState();
  });

  const [lastViewedRecipe, setLastViewedRecipe] = useState(
    () => readLastViewedRecipe()
  );

  const [searchProgress, setSearchProgress] = useState({
    stage: "",
    current: 0,
    total: 0,
    message: "",
  });

  // --------------------------------------
  // TRANSLATED DYNAMIC RECIPE DATA
  // --------------------------------------

  const [translatedRecipeData, setTranslatedRecipeData] = useState({});
  const [translatedLastViewedTitle, setTranslatedLastViewedTitle] =
    useState("");
  const [translatedError, setTranslatedError] = useState("");
  const [translationLoading, setTranslationLoading] = useState(false);

  const {
    ingredients,
    recipes,
    error,
    hasLoaded,
    ingredientKey,
    mode,
    minimumMatch,
    truncatedCount,
    skippedDetails,
  } = pageState;

  const loading = !hasLoaded;

  const tx = (value) => translateStaticText(value, isArabic);

  // --------------------------------------
  // TRANSLATE DYNAMIC RECIPE INFORMATION
  // --------------------------------------

  useEffect(() => {
    if (!isArabic) {
      setTranslatedRecipeData({});
      setTranslatedLastViewedTitle("");
      setTranslatedError("");
      setTranslationLoading(false);
      return;
    }

    const controller = new AbortController();
    const uniqueTexts = new Set();

    function addText(value) {
      const text = String(value ?? "").trim();

      if (text) {
        uniqueTexts.add(text);
      }
    }

    recipes.forEach((recipe) => {
      addText(recipe.strMeal);
      addText(recipe.strArea || "International");
    });

    if (lastViewedRecipe?.recipe?.strMeal) {
      addText(lastViewedRecipe.recipe.strMeal);
    }

    if (error) {
      addText(error);
    }

    const originalTexts = [...uniqueTexts];

    if (originalTexts.length === 0) {
      setTranslatedRecipeData({});
      setTranslatedLastViewedTitle("");
      setTranslatedError("");
      setTranslationLoading(false);

      return () => controller.abort();
    }

    setTranslationLoading(true);

    translateTextsToArabic(originalTexts, {
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;

        const translatedTexts = result?.texts || originalTexts;

        const translationMap = new Map(
          originalTexts.map((original, index) => [
            original,
            translatedTexts[index] || original,
          ])
        );

        const recipeTranslations = {};

        recipes.forEach((recipe) => {
          const originalTitle = recipe.strMeal || "";
          const originalArea = recipe.strArea || "International";

          recipeTranslations[recipe.idMeal] = {
            title:
              translationMap.get(originalTitle) || originalTitle,
            area:
              translationMap.get(originalArea) || originalArea,
          };
        });

        setTranslatedRecipeData(recipeTranslations);

        const lastViewedTitle =
          lastViewedRecipe?.recipe?.strMeal || "";

        setTranslatedLastViewedTitle(
          translationMap.get(lastViewedTitle) || lastViewedTitle
        );

        setTranslatedError(
          error ? translationMap.get(error) || error : ""
        );
      })
      .catch((translationError) => {
        if (
          translationError?.name !== "AbortError" &&
          !controller.signal.aborted
        ) {
          console.warn(
            "Could not translate Recipes page content:",
            translationError
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setTranslationLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [recipes, lastViewedRecipe, isArabic, error]);

  // --------------------------------------
  // DISPLAY HELPERS
  // --------------------------------------

  function getRecipeTitle(recipe) {
    if (!recipe) return "";

    if (!isArabic) {
      return recipe.strMeal || "";
    }

    return (
      translatedRecipeData[recipe.idMeal]?.title ||
      recipe.strMeal ||
      ""
    );
  }

  function getRecipeArea(recipe) {
    if (!recipe) return "";

    const originalArea = recipe.strArea || "International";

    if (!isArabic) {
      return originalArea;
    }

    return (
      translatedRecipeData[recipe.idMeal]?.area ||
      (originalArea === "International"
        ? tx("International")
        : originalArea)
    );
  }

  function getIngredientLabel(ingredient) {
    if (!isArabic) return ingredient;

    return translateIngredient
      ? translateIngredient(ingredient)
      : ingredient;
  }

  function getErrorMessage() {
    if (!error) return "";

    if (!isArabic) return error;

    return translatedError || error;
  }

  // --------------------------------------
  // RETURN LOCATION WITH PAGE SNAPSHOT
  // --------------------------------------

  function getReturnLocation() {
    return {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,

      state: {
        recipesReturnSnapshot: pageState,
      },
    };
  }

  // --------------------------------------
  // SAVE CURRENT PAGE STATE
  // --------------------------------------

  useEffect(() => {
    try {
      sessionStorage.setItem(
        RECIPES_STORAGE_KEY,
        JSON.stringify(pageState)
      );
    } catch (err) {
      console.error("Could not save Recipes state:", err);
    }
  }, [pageState]);

  // --------------------------------------
  // FETCH SMART / EXACT RESULTS
  // --------------------------------------

  useEffect(() => {
    if (hasLoaded) return;

    const selectedIngredients = cleanIngredients(ingredients);

    if (selectedIngredients.length === 0) {
      setPageState((previous) => ({
        ...previous,
        recipes: [],
        error: "",
        hasLoaded: true,
      }));

      return;
    }

    let isActive = true;

    const requestedKey = ingredientKey;
    const requestedMode = mode;
    const shouldForceRefresh = forceRefreshRef.current;

    forceRefreshRef.current = false;

    setSearchProgress({
      stage: "search",
      current: 0,
      total: selectedIngredients.length,
      message: "Starting recipe search...",
    });

    async function fetchRecipes() {
      try {
        const result = await runRecipeMatching(selectedIngredients, {
          mode: requestedMode,
          forceRefresh: shouldForceRefresh,

          onProgress: (progress) => {
            if (isActive) {
              setSearchProgress(progress);
            }
          },
        });

        if (!isActive) return;

        setPageState((previous) => {
          if (
            previous.ingredientKey !== requestedKey ||
            previous.mode !== requestedMode
          ) {
            return previous;
          }

          return {
            ...previous,
            recipes: result.recipes,
            truncatedCount: result.truncatedCount,
            skippedDetails: result.skippedDetails,
            error: "",
            hasLoaded: true,
          };
        });
      } catch (err) {
        if (!isActive) return;

        setPageState((previous) => {
          if (
            previous.ingredientKey !== requestedKey ||
            previous.mode !== requestedMode
          ) {
            return previous;
          }

          return {
            ...previous,
            recipes: [],
            error:
              err.message ||
              "Something went wrong while loading recipes.",
            hasLoaded: true,
          };
        });
      }
    }

    fetchRecipes();

    return () => {
      isActive = false;
    };
  }, [ingredientKey, hasLoaded, mode]);

  // --------------------------------------
  // RESTORE SCROLL POSITION
  // --------------------------------------

  useEffect(() => {
    if (!hasLoaded || scrollRestored.current) return;

    try {
      const savedScroll = sessionStorage.getItem(RECIPES_SCROLL_KEY);

      if (savedScroll !== null) {
        const position = Number(savedScroll);

        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            window.scrollTo({
              top: Number.isFinite(position) ? position : 0,
              behavior: "instant",
            });
          });
        });
      }
    } catch (err) {
      console.error("Could not restore Recipes scroll:", err);
    }

    scrollRestored.current = true;
  }, [hasLoaded]);

  // --------------------------------------
  // SAVE SCROLL POSITION
  // --------------------------------------

  useEffect(() => {
    function saveScroll() {
      try {
        sessionStorage.setItem(
          RECIPES_SCROLL_KEY,
          String(window.scrollY)
        );
      } catch {
        // Ignore storage errors.
      }
    }

    window.addEventListener("scroll", saveScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", saveScroll);
    };
  }, []);

  // --------------------------------------
  // SAVE LAST VIEWED RECIPE
  // --------------------------------------

  function handleRecipeClick(recipe, matchData) {
    const savedRecipe = {
      recipe,
      ingredients: cleanIngredients(ingredients),
      matchData,
      savedAt: Date.now(),
    };

    try {
      sessionStorage.setItem(
        RECIPES_SCROLL_KEY,
        String(window.scrollY)
      );

      sessionStorage.setItem(
        RECIPES_STORAGE_KEY,
        JSON.stringify(pageState)
      );

      sessionStorage.setItem(
        LAST_VIEWED_RECIPE_KEY,
        JSON.stringify(savedRecipe)
      );
    } catch (err) {
      console.error("Could not save Recipes navigation state:", err);
    }

    setLastViewedRecipe(savedRecipe);
  }

  function handleContinueRecipeClick() {
    try {
      sessionStorage.setItem(
        RECIPES_SCROLL_KEY,
        String(window.scrollY)
      );

      sessionStorage.setItem(
        RECIPES_STORAGE_KEY,
        JSON.stringify(pageState)
      );
    } catch (err) {
      console.error("Could not save Recipes navigation state:", err);
    }
  }

  // --------------------------------------
  // MODE / FILTER / PAGE ACTIONS
  // --------------------------------------

  function handleModeChange(nextMode) {
    if (
      loading ||
      nextMode === mode ||
      !["smart", "exact"].includes(nextMode)
    ) {
      return;
    }

    setPageState((previous) => ({
      ...previous,
      mode: nextMode,
      minimumMatch: 0,
      recipes: [],
      error: "",
      truncatedCount: 0,
      skippedDetails: 0,
      hasLoaded: previous.ingredients.length === 0,
    }));
  }

  function handleMinimumMatchChange(value) {
    setPageState((previous) => ({
      ...previous,
      minimumMatch: value,
    }));
  }

  function handleRefresh() {
    if (loading || ingredients.length === 0) return;

    forceRefreshRef.current = true;

    setPageState((previous) => ({
      ...previous,
      minimumMatch: 0,
      error: "",
      recipes: [],
      truncatedCount: 0,
      skippedDetails: 0,
      hasLoaded: false,
    }));
  }

  function handleRetry() {
    forceRefreshRef.current = true;

    setPageState((previous) => ({
      ...previous,
      error: "",
      recipes: [],
      truncatedCount: 0,
      skippedDetails: 0,
      hasLoaded: false,
    }));
  }

  function handleReset() {
    const emptyState = createEmptyState();

    try {
      sessionStorage.removeItem(RECIPES_STORAGE_KEY);
      sessionStorage.removeItem(RECIPES_SCROLL_KEY);
    } catch {
      // Ignore storage errors.
    }

    forceRefreshRef.current = false;

    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
      },
      {
        replace: true,
        state: null,
      }
    );

    setPageState(emptyState);

    setSearchProgress({
      stage: "",
      current: 0,
      total: 0,
      message: "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const canReset =
    ingredients.length > 0 ||
    recipes.length > 0 ||
    Boolean(error) ||
    mode !== "smart" ||
    minimumMatch > 0;

  // --------------------------------------
  // FILTER RESULTS
  // --------------------------------------

  const filteredRecipes = recipes.filter(
    (recipe) => recipe.matchPercent >= minimumMatch
  );

  const readyRecipes = filteredRecipes.filter(
    (recipe) => recipe.matchPercent === 100
  );

  const almostReadyRecipes = filteredRecipes.filter(
    (recipe) =>
      recipe.matchPercent >= 70 &&
      recipe.matchPercent < 100
  );

  const moreNeededRecipes = filteredRecipes.filter(
    (recipe) => recipe.matchPercent < 70
  );

  // --------------------------------------
  // RECIPE CARD
  // --------------------------------------

  function renderRecipeCards(items) {
    return (
      <div className="recipes-grid">
        {items.map((recipe) => {
          const visibleAvailable =
            recipe.availableIngredients.slice(0, 3);

          const visibleMissing =
            recipe.missingIngredients.slice(0, 3);

          const matchData = {
            availableIngredients: recipe.availableIngredients,
            missingIngredients: recipe.missingIngredients,
            matchPercent: recipe.matchPercent,
            totalIngredients: recipe.totalIngredients,
          };

          const recipeLinkState = {
            recipe,
            ingredients,
            matchData,
            returnTo: getReturnLocation(),
          };

          const displayedTitle = getRecipeTitle(recipe);
          const displayedArea = getRecipeArea(recipe);

          return (
            <article
              className="meal-card smart-meal-card"
              key={recipe.idMeal}
            >
              <div className="meal-card-visual">
                <Link
                  to={`/recipes/${recipe.idMeal}`}
                  className="meal-card-image-link"
                  onClick={() =>
                    handleRecipeClick(recipe, matchData)
                  }
                  state={recipeLinkState}
                >
                  <img
                    src={recipe.strMealThumb}
                    alt={displayedTitle}
                    className="meal-card-image"
                    loading="lazy"
                  />
                </Link>

                <div
                  className={`meal-card-match-badge ${
                    recipe.matchPercent === 100
                      ? "is-ready"
                      : recipe.matchPercent >= 70
                      ? "is-almost"
                      : "is-partial"
                  }`}
                >
                  <strong>{recipe.matchPercent}%</strong>
                  <span>{tx("match")}</span>
                </div>

                <FavoriteButton
                  recipe={recipe}
                  className="meal-card-fav"
                />
              </div>

              <div className="meal-card-content">
                <div className="meal-card-title-row">
                  <h3 dir={isArabic ? "rtl" : "ltr"}>
                    {displayedTitle}
                  </h3>

                  {recipe.matchPercent === 100 && (
                    <span className="meal-ready-mini">
                      <CheckCircle2 size={14} />
                      {tx("Ready")}
                    </span>
                  )}
                </div>

                <p className="meal-card-area">
                  {displayedArea} {tx("cuisine")}
                </p>

                <div className="meal-match-progress">
                  <div className="meal-match-progress-info">
                    <span>
                      {isArabic
                        ? `${recipe.availableCount} من ${recipe.totalIngredients} مكون متوفر`
                        : `${recipe.availableCount} of ${recipe.totalIngredients} ingredients available`}
                    </span>

                    <strong>{recipe.matchPercent}%</strong>
                  </div>

                  <div className="meal-match-progress-track">
                    <div
                      className="meal-match-progress-fill"
                      style={{
                        width: `${recipe.matchPercent}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="meal-card-ingredient-info">
                  <div className="meal-card-available">
                    <span className="meal-card-info-label">
                      <CheckCircle2 size={14} />
                      {tx("You have")}
                    </span>

                    <p dir={isArabic ? "rtl" : "ltr"}>
                      {visibleAvailable
                        .map(getIngredientLabel)
                        .join(", ")}

                      {recipe.availableIngredients.length > 3 &&
                        (isArabic
                          ? ` +${recipe.availableIngredients.length - 3} إضافي`
                          : ` +${recipe.availableIngredients.length - 3} more`)}
                    </p>
                  </div>

                  {recipe.missingIngredients.length > 0 && (
                    <div className="meal-card-missing">
                      <span className="meal-card-info-label">
                        <AlertCircle size={14} />
                        {tx("Missing")}
                      </span>

                      <p dir={isArabic ? "rtl" : "ltr"}>
                        {visibleMissing
                          .map(getIngredientLabel)
                          .join(", ")}

                        {recipe.missingIngredients.length > 3 &&
                          (isArabic
                            ? ` +${recipe.missingIngredients.length - 3} إضافي`
                            : ` +${recipe.missingIngredients.length - 3} more`)}
                      </p>
                    </div>
                  )}
                </div>

                <Link
                  to={`/recipes/${recipe.idMeal}`}
                  className="meal-card-link"
                  onClick={() =>
                    handleRecipeClick(recipe, matchData)
                  }
                  state={recipeLinkState}
                >
                  {tx("View Recipe")}
                  {isArabic ? (
                    <ArrowLeft size={17} />
                  ) : (
                    <ArrowRight size={17} />
                  )}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  // --------------------------------------
  // RECIPE GROUP
  // --------------------------------------

  function renderRecipeGroup({
    title,
    description,
    items,
    type,
    icon,
  }) {
    if (items.length === 0) return null;

    return (
      <section className={`recipes-result-group ${type}`}>
        <div className="recipes-group-heading">
          <div className={`recipes-group-icon ${type}-icon`}>
            {icon}
          </div>

          <div className="recipes-group-text">
            <h3>{title}</h3>
            <p>{description}</p>
          </div>

          <span className="recipes-group-count">
            {items.length}
          </span>
        </div>

        {renderRecipeCards(items)}
      </section>
    );
  }

  // ======================================
  // PAGE UI
  // ======================================

  const displayedLastViewedTitle =
    translatedLastViewedTitle ||
    (lastViewedRecipe?.recipe
      ? getRecipeTitle(lastViewedRecipe.recipe)
      : "");

  return (
    <main
      className="recipes-page"
      dir={isArabic ? "rtl" : "ltr"}
      lang={isArabic ? "ar" : "en"}
    >
      {/* PAGE HEADER */}

      <section className="recipes-header">
        <div className="recipes-header-content">
          <span className="recipes-eyebrow">
            <ChefHat size={16} />
            {tx("CHEFBOOK DISCOVERY")}
          </span>

          <h1>
            {isArabic ? (
              <>
                {tx("Discover your")}{" "}
                <span>{tx("recipes.")}</span>
              </>
            ) : (
              <>
                Discover your <span>recipes.</span>
              </>
            )}
          </h1>

          <p>
            {tx(
              "Find the best recipes for the ingredients you already have. Cook something wonderful with what is in your kitchen."
            )}
          </p>
        </div>

        <div className="recipes-header-icon">
          <UtensilsCrossed size={38} />
        </div>
      </section>

      {/* CONTINUE LAST VIEWED RECIPE */}

      {lastViewedRecipe?.recipe?.idMeal && (
        <section className="recipes-search-summary recipes-continue-summary">
          <div className="recipes-summary-heading">
            <div className="recipes-summary-icon">
              <ChefHat size={20} />
            </div>

            <div>
              <h2>{tx("Continue where you left off")}</h2>
              <p dir={isArabic ? "rtl" : "ltr"}>
                {displayedLastViewedTitle}
              </p>
            </div>
          </div>

          <Link
            to={`/recipes/${lastViewedRecipe.recipe.idMeal}`}
            className="recipes-edit-link"
            onClick={handleContinueRecipeClick}
            state={{
              recipe: lastViewedRecipe.recipe,
              ingredients: lastViewedRecipe.ingredients || [],
              matchData: lastViewedRecipe.matchData || null,
              returnTo: getReturnLocation(),
            }}
          >
            {tx("Continue Recipe")}
            {isArabic ? (
              <ArrowLeft size={16} />
            ) : (
              <ArrowRight size={16} />
            )}
          </Link>
        </section>
      )}

      {/* SELECTED INGREDIENTS */}

      <section className="recipes-search-summary">
        <div className="recipes-summary-heading">
          <div className="recipes-summary-icon">
            <Search size={20} />
          </div>

          <div>
            <h2>{tx("Your ingredients")}</h2>

            <p>
              {ingredients.length > 0
                ? isArabic
                  ? `${ingredients.length} مكونات محددة`
                  : `${ingredients.length} ${tx("ingredients selected")}`
                : tx("No ingredients selected yet")}
            </p>
          </div>
        </div>

        {ingredients.length > 0 ? (
          <div className="recipes-ingredients-list">
            {ingredients.map((ingredient, index) => (
              <span
                className="recipes-ingredient-tag"
                key={`${ingredient}-${index}`}
                dir={isArabic ? "rtl" : "ltr"}
              >
                {getIngredientLabel(ingredient)}
              </span>
            ))}
          </div>
        ) : (
          <p className="recipes-no-ingredients">
            {tx("Add ingredients to discover matching recipes.")}
          </p>
        )}

        <Link to="/#ingredient-search" className="recipes-edit-link">
          {isArabic ? (
            <ArrowRight size={16} />
          ) : (
            <ArrowLeft size={16} />
          )}
          {tx("Edit ingredients")}
        </Link>
      </section>

      {/* RESULTS */}

      <section className="recipes-results-section">
        <div className="recipes-results-heading">
          <div>
            <span className="recipes-section-eyebrow">
              {tx("YOUR NEXT MEAL")}
            </span>

            <h2>
              {mode === "smart"
                ? tx("Your best recipe matches")
                : tx("Exact ingredient matches")}
            </h2>

            <p>
              {loading
                ? isArabic
                  ? searchProgress.stage === "details"
                    ? tx("Analyzing recipe ingredients...")
                    : tx("Finding recipes for your ingredients...")
                  : searchProgress.message ||
                    tx("Finding recipes for your ingredients...")
                : isArabic
                ? `${filteredRecipes.length} من ${recipes.length} وصفة معروضة`
                : `${filteredRecipes.length} of ${recipes.length} recipes shown`}
            </p>

            {isArabic && translationLoading && recipes.length > 0 && (
              <p className="recipes-translation-status">
                جارٍ ترجمة أسماء الوصفات...
              </p>
            )}
          </div>

          <div className="recipes-results-actions">
            <button
              type="button"
              className="recipes-refresh-btn"
              onClick={handleRefresh}
              disabled={loading || ingredients.length === 0}
            >
              {loading ? (
                <LoaderCircle
                  size={17}
                  className="recipes-button-spinner"
                />
              ) : (
                <RefreshCw size={17} />
              )}
              {tx("Refresh")}
            </button>

            <button
              type="button"
              className="recipes-reset-btn"
              onClick={handleReset}
              disabled={!canReset || loading}
            >
              <RotateCcw size={17} />
              {tx("Reset")}
            </button>
          </div>
        </div>

        {/* SEARCH MODES */}

        {ingredients.length > 0 && (
          <div className="recipes-mode-switch">
            <button
              type="button"
              className={`recipes-mode-btn ${
                mode === "smart" ? "active" : ""
              }`}
              onClick={() => handleModeChange("smart")}
              disabled={loading}
            >
              <Sparkles size={16} />
              {tx("Smart Match")}
            </button>

            <button
              type="button"
              className={`recipes-mode-btn ${
                mode === "exact" ? "active" : ""
              }`}
              onClick={() => handleModeChange("exact")}
              disabled={loading}
            >
              <Search size={16} />
              {tx("Exact Ingredients")}
            </button>
          </div>
        )}

        {/* MINIMUM MATCH FILTER */}

        {!loading && !error && recipes.length > 0 && (
          <div className="recipes-match-filter">
            <div className="recipes-match-filter-heading">
              <span>{tx("Minimum match")}</span>
              <p>
                {tx(
                  "Show recipes with at least this compatibility."
                )}
              </p>
            </div>

            <div className="recipes-match-filter-options">
              {MATCH_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className={`recipes-match-filter-btn ${
                    minimumMatch === filter.value ? "active" : ""
                  }`}
                  onClick={() =>
                    handleMinimumMatchChange(filter.value)
                  }
                  aria-pressed={minimumMatch === filter.value}
                >
                  {tx(filter.label)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="recipes-status-state">
            <LoaderCircle className="recipes-spinner" size={38} />

            <h3>
              {isArabic
                ? searchProgress.stage === "details"
                  ? tx("Analyzing recipe ingredients...")
                  : tx("Finding delicious recipes...")
                : searchProgress.stage === "details"
                ? "Analyzing recipe ingredients..."
                : "Finding delicious recipes..."}
            </h3>

            <p>
              {isArabic
                ? tx("Please wait while we search your ingredients.")
                : searchProgress.message ||
                  "Please wait while we search your ingredients."}
            </p>

            {searchProgress.total > 0 && (
              <div className="recipes-loading-progress">
                <div className="recipes-loading-progress-info">
                  <span>
                    {isArabic
                      ? searchProgress.stage === "details"
                        ? "تحليل الوصفات"
                        : "البحث عن المكونات"
                      : searchProgress.stage === "details"
                      ? "Recipe analysis"
                      : "Ingredient searches"}
                  </span>

                  <strong>
                    {searchProgress.current} / {searchProgress.total}
                  </strong>
                </div>

                <div className="recipes-loading-progress-track">
                  <div
                    className="recipes-loading-progress-fill"
                    style={{
                      width: `${
                        (searchProgress.current /
                          searchProgress.total) *
                        100
                      }%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="recipes-status-state recipes-error-state">
            <AlertCircle size={38} />
            <h3>{tx("Couldn't load recipes")}</h3>
            <p dir={isArabic ? "rtl" : "ltr"}>
              {getErrorMessage()}
            </p>

            <button
              type="button"
              className="recipes-back-btn"
              onClick={handleRetry}
            >
              {tx("Try again")}
            </button>
          </div>
        )}

        {/* NO INGREDIENTS */}

        {!loading && !error && ingredients.length === 0 && (
          <div className="recipes-empty-state">
            <div className="recipes-empty-icon">
              <ChefHat size={38} />
            </div>

            <h3>{tx("No ingredients selected")}</h3>

            <p>
              {tx(
                "Add ingredients first to discover matching recipes."
              )}
            </p>

            <Link
              to="/#ingredient-search"
              className="recipes-back-btn"
            >
              <Search size={17} />
              {tx("Search with ingredients")}
            </Link>
          </div>
        )}

        {/* NO API RESULTS */}

        {!loading &&
          !error &&
          ingredients.length > 0 &&
          recipes.length === 0 && (
            <div className="recipes-empty-state">
              <div className="recipes-empty-icon">
                <ChefHat size={38} />
              </div>

              <h3>
                {mode === "smart"
                  ? tx("No matching recipes found")
                  : tx("No exact matches found")}
              </h3>

              <p>
                {mode === "smart"
                  ? tx(
                      "Try different ingredients or refresh the search."
                    )
                  : tx(
                      "No recipe was found containing every selected ingredient. Try Smart Match to discover more options."
                    )}
              </p>

              {mode === "exact" ? (
                <button
                  type="button"
                  className="recipes-back-btn"
                  onClick={() => handleModeChange("smart")}
                >
                  <Sparkles size={17} />
                  {tx("Try Smart Match")}
                </button>
              ) : (
                <Link
                  to="/#ingredient-search"
                  className="recipes-back-btn"
                >
                  <Search size={17} />
                  {tx("Edit ingredients")}
                </Link>
              )}
            </div>
          )}

        {/* NO RESULTS FOR SELECTED FILTER */}

        {!loading &&
          !error &&
          recipes.length > 0 &&
          filteredRecipes.length === 0 && (
            <div className="recipes-empty-state recipes-filter-empty">
              <div className="recipes-empty-icon">
                <Search size={35} />
              </div>

              <h3>{tx("No recipes meet this match level")}</h3>

              <p>
                {tx(
                  "Try a lower percentage to see more matching recipes."
                )}
              </p>

              <button
                type="button"
                className="recipes-back-btn"
                onClick={() => handleMinimumMatchChange(0)}
              >
                {tx("Show all matches")}
              </button>
            </div>
          )}

        {/* RESULTS */}

        {!loading &&
          !error &&
          filteredRecipes.length > 0 && (
            <>
              {(truncatedCount > 0 || skippedDetails > 0) && (
                <div className="recipes-match-warning">
                  <AlertCircle size={17} />

                  <p>
                    {isArabic ? (
                      <>
                        {truncatedCount > 0 &&
                          `تم تحليل ${recipes.length} وصفة من أصل ${
                            recipes.length + truncatedCount
                          } وصفة مرشحة. `}

                        {skippedDetails > 0 &&
                          `تعذر تحليل ${skippedDetails} وصفة.`}
                      </>
                    ) : (
                      <>
                        {truncatedCount > 0 &&
                          `The ${recipes.length} analyzed results were selected from ${
                            recipes.length + truncatedCount
                          } candidates. `}

                        {skippedDetails > 0 &&
                          `${skippedDetails} recipe(s) could not be analyzed.`}
                      </>
                    )}
                  </p>
                </div>
              )}

              {/* SMART MATCH GROUPS */}

              {mode === "smart" && (
                <>
                  {renderRecipeGroup({
                    title: tx("Ready to Cook"),
                    description: tx(
                      "All recipe ingredients are available in your kitchen."
                    ),
                    items: readyRecipes,
                    type: "ready-group",
                    icon: <CheckCircle2 size={20} />,
                  })}

                  {renderRecipeGroup({
                    title: tx("Almost Ready"),
                    description: tx(
                      "Recipes with 70% to 99% ingredient availability."
                    ),
                    items: almostReadyRecipes,
                    type: "almost-group",
                    icon: <PackageCheck size={20} />,
                  })}

                  {renderRecipeGroup({
                    title: tx("More Ingredients Needed"),
                    description: tx(
                      "Discover recipes that need more shopping before cooking."
                    ),
                    items: moreNeededRecipes,
                    type: "more-group",
                    icon: <AlertCircle size={20} />,
                  })}
                </>
              )}

              {/* EXACT MODE */}

              {mode === "exact" && (
                <section className="recipes-result-group exact-group">
                  <div className="recipes-group-heading">
                    <div className="recipes-group-icon exact-group-icon">
                      <CheckCircle2 size={20} />
                    </div>

                    <div className="recipes-group-text">
                      <h3>{tx("Exact Ingredient Results")}</h3>
                      <p>
                        {tx(
                          "Recipes returned by every selected ingredient search."
                        )}
                      </p>
                    </div>

                    <span className="recipes-group-count">
                      {filteredRecipes.length}
                    </span>
                  </div>

                  {renderRecipeCards(filteredRecipes)}
                </section>
              )}
            </>
          )}
      </section>
    </main>
  );
}

export default Recipes;