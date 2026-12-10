
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Search,
  X,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import IngredientTag from "./IngredientTag";
import verifiedIngredients from "../data/verifiedIngredients.json";

import { searchRecipesByIngredient } from "../services/recipeAPI";
import { useLanguage } from "../Context/LanguageContext";

import "../styles/ingredients.css";

const VALIDATION_CACHE_KEY =
  "chefbook_ingredient_validation_cache_v1";

const PANTRY_STORAGE_KEY =
  "chefbook_pantry_ingredients_v1";

const RECIPES_STORAGE_KEY =
  "chefbook_smart_recipes_state_v1";

const VALIDATION_SUCCESS_TTL = 12 * 60 * 60 * 1000;
const VALIDATION_EMPTY_TTL = 30 * 60 * 1000;

// --------------------------------------
// NORMALIZE INGREDIENT NAME
// --------------------------------------

function normalizeIngredient(value) {
  return String(value ?? "")
    .trim()
    .toLocaleLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

// --------------------------------------
// CLEAN INGREDIENT LIST
// --------------------------------------

function cleanIngredientList(values) {
  if (!Array.isArray(values)) return [];

  const uniqueIngredients = new Map();

  values.forEach((ingredient) => {
    const name = String(ingredient ?? "").trim();
    const normalizedName = normalizeIngredient(name);

    if (name && !uniqueIngredients.has(normalizedName)) {
      uniqueIngredients.set(normalizedName, name);
    }
  });

  return [...uniqueIngredients.values()];
}

// --------------------------------------
// SAVE PANTRY INGREDIENTS
// --------------------------------------

function savePantryIngredients(ingredients) {
  try {
    sessionStorage.setItem(
      PANTRY_STORAGE_KEY,
      JSON.stringify(cleanIngredientList(ingredients))
    );
  } catch (error) {
    console.warn(
      "Could not save pantry ingredients:",
      error
    );
  }
}

// --------------------------------------
// READ SAVED PANTRY INGREDIENTS
// --------------------------------------

function readSavedPantryIngredients(initialIngredients) {
  if (
    Array.isArray(initialIngredients) &&
    initialIngredients.length > 0
  ) {
    return cleanIngredientList(initialIngredients);
  }

  try {
    const savedPantry = sessionStorage.getItem(
      PANTRY_STORAGE_KEY
    );

    if (savedPantry !== null) {
      const parsedPantry = JSON.parse(savedPantry);

      return cleanIngredientList(parsedPantry);
    }

    const savedRecipes = sessionStorage.getItem(
      RECIPES_STORAGE_KEY
    );

    if (savedRecipes) {
      const parsedRecipes = JSON.parse(savedRecipes);

      if (Array.isArray(parsedRecipes?.ingredients)) {
        return cleanIngredientList(
          parsedRecipes.ingredients
        );
      }
    }
  } catch (error) {
    console.warn(
      "Could not restore pantry ingredients:",
      error
    );
  }

  return [];
}

// --------------------------------------
// SPELLING DISTANCE
// --------------------------------------

function getLevenshteinDistance(left, right) {
  const a = normalizeIngredient(left);
  const b = normalizeIngredient(right);

  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let previousRow = Array.from(
    { length: b.length + 1 },
    (_, index) => index
  );

  for (let i = 1; i <= a.length; i += 1) {
    const currentRow = [i];

    for (let j = 1; j <= b.length; j += 1) {
      const substitutionCost =
        a[i - 1] === b[j - 1] ? 0 : 1;

      currentRow[j] = Math.min(
        currentRow[j - 1] + 1,
        previousRow[j] + 1,
        previousRow[j - 1] + substitutionCost
      );
    }

    previousRow = currentRow;
  }

  return previousRow[b.length];
}

// --------------------------------------
// GET AUTOCOMPLETE SUGGESTIONS
// SEARCH IN ENGLISH AND ARABIC
// --------------------------------------

function getIngredientSuggestions(
  query,
  options,
  translateIngredient,
  limit = 7
) {
  const normalizedQuery = normalizeIngredient(query);

  if (normalizedQuery.length < 2) {
    return [];
  }

  const rankedSuggestions = options
    .map((ingredient) => {
      const englishName = normalizeIngredient(ingredient);

      const arabicName = normalizeIngredient(
        translateIngredient(ingredient)
      );

      const searchableNames = [
        englishName,
        arabicName,
      ].filter(Boolean);

      let score = Infinity;

      searchableNames.forEach((normalizedName) => {
        let currentScore = Infinity;

        if (normalizedName === normalizedQuery) {
          currentScore = -1;
        } else if (normalizedName.startsWith(normalizedQuery)) {
          currentScore = 0;
        } else if (normalizedName.includes(normalizedQuery)) {
          currentScore = 1;
        } else if (normalizedQuery.length >= 4) {
          const words = normalizedName.split(" ");

          const distance = Math.min(
            ...words.map((word) =>
              getLevenshteinDistance(
                normalizedQuery,
                word
              )
            )
          );

          const allowedDistance =
            normalizedQuery.length <= 5 ? 1 : 2;

          if (distance <= allowedDistance) {
            currentScore = 2 + distance;
          }
        }

        score = Math.min(score, currentScore);
      });

      return {
        ingredient,
        score,
      };
    })
    .filter((item) => Number.isFinite(item.score))
    .sort(
      (a, b) =>
        a.score - b.score ||
        a.ingredient.localeCompare(b.ingredient)
    );

  return rankedSuggestions
    .slice(0, limit)
    .map((item) => item.ingredient);
}

// --------------------------------------
// VALIDATION CACHE
// --------------------------------------

function readValidationCache() {
  try {
    const saved = sessionStorage.getItem(
      VALIDATION_CACHE_KEY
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

function getCachedValidation(ingredient) {
  const cache = readValidationCache();
  const key = normalizeIngredient(ingredient);
  const entry = cache[key];

  if (!entry || !entry.status || !entry.checkedAt) {
    return null;
  }

  const age = Date.now() - entry.checkedAt;

  const ttl =
    entry.status === "valid"
      ? VALIDATION_SUCCESS_TTL
      : entry.status === "no-recipes"
        ? VALIDATION_EMPTY_TTL
        : 0;

  if (!ttl || age >= ttl) {
    return null;
  }

  return entry;
}

function saveValidationCache(ingredient, status) {
  try {
    const cache = readValidationCache();

    cache[normalizeIngredient(ingredient)] = {
      status,
      checkedAt: Date.now(),
    };

    sessionStorage.setItem(
      VALIDATION_CACHE_KEY,
      JSON.stringify(cache)
    );
  } catch (error) {
    console.warn(
      "Could not save ingredient validation cache:",
      error
    );
  }
}

// --------------------------------------
// EXTRACT API RESULTS
// --------------------------------------

function extractMeals(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (response && Array.isArray(response.meals)) {
    return response.meals;
  }

  if (response === null || response?.meals === null) {
    return [];
  }

  throw new Error("Unexpected ingredient search response.");
}

// ======================================
// INGREDIENT INPUT
// ======================================

function IngredientInput({
  onSearch,
  variant = "home",
  initialIngredients = [],
}) {
  const {
    t,
    isArabic,
    translateIngredient,
    getIngredientEnglishName,
  } = useLanguage();

  const [inputValue, setInputValue] = useState("");

  const [ingredients, setIngredients] = useState(() =>
    readSavedPantryIngredients(initialIngredients)
  );

  const [error, setError] = useState(null);

  // Ingredient validation states
  const [isValidating, setIsValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState("");
  const [validationMessage, setValidationMessage] = useState(null);
  const [retryIngredient, setRetryIngredient] = useState("");

  // Autocomplete state
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Browse Ingredients states
  const [isBrowserOpen, setIsBrowserOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [ingredientSearch, setIngredientSearch] = useState("");

  const isHome = variant === "home";

  const ingredientOptions = Array.isArray(verifiedIngredients)
    ? verifiedIngredients
    : [];

  // --------------------------------------
  // DYNAMICALLY TRANSLATE SAVED MESSAGES
  // --------------------------------------

  function getLocalizedMessage(message) {
    if (!message) return "";

    // Backward compatibility for any plain text message.
    if (typeof message === "string") {
      return message;
    }

    const variables = {
      ...(message.variables || {}),
    };

    // Translate the ingredient name itself in Arabic.
    if (
      isArabic &&
      typeof variables.ingredient === "string"
    ) {
      variables.ingredient = translateIngredient(
        variables.ingredient
      );
    }

    return t(message.key, variables);
  }

  // --------------------------------------
  // AUTOMATICALLY SAVE PANTRY INGREDIENTS
  // --------------------------------------

  useEffect(() => {
    savePantryIngredients(ingredients);
  }, [ingredients]);

  // --------------------------------------
  // AUTOCOMPLETE
  // SEARCH IN BOTH LANGUAGES
  // --------------------------------------

  const suggestions = useMemo(
    () =>
      getIngredientSuggestions(
        inputValue,
        ingredientOptions,
        translateIngredient
      ),
    [
      inputValue,
      ingredientOptions,
      translateIngredient,
      isArabic,
    ]
  );

  // --------------------------------------
  // BROWSE SEARCH
  // SEARCH IN BOTH LANGUAGES
  // --------------------------------------

  const filteredIngredients = useMemo(() => {
    const normalizedSearch =
      normalizeIngredient(ingredientSearch);

    if (!normalizedSearch) {
      return ingredientOptions;
    }

    return ingredientOptions.filter((ingredient) => {
      const englishName =
        normalizeIngredient(ingredient);

      const arabicName =
        normalizeIngredient(
          translateIngredient(ingredient)
        );

      return (
        englishName.includes(normalizedSearch) ||
        arabicName.includes(normalizedSearch)
      );
    });
  }, [
    ingredientSearch,
    ingredientOptions,
    translateIngredient,
    isArabic,
  ]);

  // --------------------------------------
  // VALIDATION FEEDBACK
  // --------------------------------------

  function clearValidationFeedback() {
    setError(null);
    setValidationStatus("");
    setValidationMessage(null);
    setRetryIngredient("");
  }

  // --------------------------------------
  // ADD A VERIFIED INGREDIENT TO PANTRY
  // ALWAYS SAVE THE ENGLISH API NAME
  // --------------------------------------

  function addVerifiedIngredient(ingredient) {
    const exists = ingredients.some(
      (item) =>
        normalizeIngredient(item) ===
        normalizeIngredient(ingredient)
    );

    if (exists) {
      setValidationStatus("duplicate");

      setValidationMessage({
        key: "{{ingredient}} is already in your pantry.",
        variables: { ingredient },
      });

      setRetryIngredient("");
      return;
    }

    setIngredients((current) => {
      const alreadyExists = current.some(
        (item) =>
          normalizeIngredient(item) ===
          normalizeIngredient(ingredient)
      );

      return alreadyExists
        ? current
        : [...current, ingredient];
    });

    setInputValue("");
    setShowSuggestions(false);
    setError(null);

    setValidationStatus("success");

    setValidationMessage({
      key: "{{ingredient}} was verified and added to your pantry.",
      variables: { ingredient },
    });

    setRetryIngredient("");
  }

  // --------------------------------------
  // VALIDATE MANUAL INGREDIENT
  // ACCEPT ARABIC OR ENGLISH
  // --------------------------------------

  async function handleValidateAndAdd(
    candidate = inputValue,
    { force = false } = {}
  ) {
    const enteredIngredient = String(candidate ?? "").trim();

    if (isValidating) return;

    if (!enteredIngredient) {
      setError({
        key: "Please enter an ingredient.",
        variables: {},
      });

      setValidationStatus("");
      setValidationMessage(null);
      setShowSuggestions(false);
      return;
    }

    setError(null);

    // Convert Arabic input into its English API name.
    const englishCandidate =
      getIngredientEnglishName(enteredIngredient);

    // Find the exact verified English ingredient.
    const canonicalIngredient = ingredientOptions.find(
      (item) =>
        normalizeIngredient(item) ===
        normalizeIngredient(englishCandidate)
    );

    // --------------------------------------
    // UNKNOWN / NOT EXACT INGREDIENT
    // --------------------------------------

    if (!canonicalIngredient) {
      const possibleMatches = getIngredientSuggestions(
        enteredIngredient,
        ingredientOptions,
        translateIngredient,
        5
      );

      setValidationStatus("unknown");

      setValidationMessage({
        key:
          possibleMatches.length > 0
            ? "This name is not an exact verified match. Choose one of the suggested ingredients."
            : "This ingredient could not be found in our verified ingredient list. Check its spelling.",
        variables: {},
      });

      setShowSuggestions(true);
      setRetryIngredient("");
      return;
    }

    // --------------------------------------
    // CHECK DUPLICATES
    // --------------------------------------

    const isDuplicate = ingredients.some(
      (item) =>
        normalizeIngredient(item) ===
        normalizeIngredient(canonicalIngredient)
    );

    if (isDuplicate) {
      setValidationStatus("duplicate");

      setValidationMessage({
        key: "{{ingredient}} is already in your pantry.",
        variables: {
          ingredient: canonicalIngredient,
        },
      });

      setRetryIngredient("");
      setShowSuggestions(false);
      return;
    }

    // --------------------------------------
    // START VALIDATION
    // --------------------------------------

    setShowSuggestions(false);
    setValidationStatus("checking");

    setValidationMessage({
      key: "Checking whether {{ingredient}} has available recipes...",
      variables: {
        ingredient: canonicalIngredient,
      },
    });

    setRetryIngredient("");

    // --------------------------------------
    // CHECK CACHE
    // --------------------------------------

    const cachedResult = force
      ? null
      : getCachedValidation(canonicalIngredient);

    if (cachedResult?.status === "valid") {
      addVerifiedIngredient(canonicalIngredient);
      return;
    }

    if (cachedResult?.status === "no-recipes") {
      setValidationStatus("no-recipes");

      setValidationMessage({
        key:
          "No recipes were found for {{ingredient}}. It was not added to your pantry.",
        variables: {
          ingredient: canonicalIngredient,
        },
      });

      setRetryIngredient(canonicalIngredient);
      return;
    }

    // --------------------------------------
    // API VALIDATION
    // --------------------------------------

    setIsValidating(true);

    try {
      // Always send the English canonical ingredient.
      const response = await searchRecipesByIngredient(
        canonicalIngredient
      );

      const meals = extractMeals(response);

      if (meals.length === 0) {
        saveValidationCache(
          canonicalIngredient,
          "no-recipes"
        );

        setValidationStatus("no-recipes");

        setValidationMessage({
          key:
            'The ingredient "{{ingredient}}" was checked, but no recipes are currently available for it. It was not added.',
          variables: {
            ingredient: canonicalIngredient,
          },
        });

        setRetryIngredient(canonicalIngredient);
        return;
      }

      saveValidationCache(canonicalIngredient, "valid");

      addVerifiedIngredient(canonicalIngredient);
    } catch (validationError) {
      console.error(
        `Could not validate ${canonicalIngredient}:`,
        validationError
      );

      setValidationStatus("network-error");

      setValidationMessage({
        key:
          "We couldn't verify {{ingredient}} because of a connection or API problem. The ingredient has not been marked as invalid. Please retry.",
        variables: {
          ingredient: canonicalIngredient,
        },
      });

      setRetryIngredient(canonicalIngredient);
    } finally {
      setIsValidating(false);
    }
  }

  // --------------------------------------
  // RETRY VALIDATION
  // --------------------------------------

  function handleRetryValidation() {
    if (!retryIngredient || isValidating) return;

    handleValidateAndAdd(retryIngredient, {
      force: true,
    });
  }

  // --------------------------------------
  // MANUAL ADDITION
  // --------------------------------------

  function handleAddIngredient() {
    handleValidateAndAdd(inputValue);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddIngredient();
    }

    if (event.key === "Escape") {
      setShowSuggestions(false);
    }
  }

  // --------------------------------------
  // AUTOCOMPLETE SELECTION
  // --------------------------------------

  function handleSelectSuggestion(ingredient) {
    // The suggestion is always stored as its English API name.
    setInputValue(ingredient);
    setShowSuggestions(false);
    setError(null);

    handleValidateAndAdd(ingredient);
  }

  // --------------------------------------
  // REMOVE INGREDIENT
  // --------------------------------------

  function handleRemoveIngredient(index) {
    setIngredients((current) =>
      current.filter((_, i) => i !== index)
    );

    clearValidationFeedback();
  }

  // --------------------------------------
  // CLEAR ALL INGREDIENTS
  // --------------------------------------

  function handleClearAll() {
    setIngredients([]);
    savePantryIngredients([]);

    setInputValue("");
    setShowSuggestions(false);

    clearValidationFeedback();
  }

  // ======================================
  // BROWSE INGREDIENTS
  // ======================================

  function handleOpenBrowser() {
    setIsBrowserOpen(true);
    setSelectedOptions([]);
    setIngredientSearch("");
    setError(null);
  }

  function handleCloseBrowser() {
    setIsBrowserOpen(false);
    setSelectedOptions([]);
    setIngredientSearch("");
  }

  useEffect(() => {
    if (!isBrowserOpen) return;

    function handleEscape(event) {
      if (event.key === "Escape") {
        handleCloseBrowser();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isBrowserOpen]);

  // --------------------------------------
  // TOGGLE BROWSE OPTION
  // --------------------------------------

  function handleToggleOption(ingredient) {
    setSelectedOptions((current) => {
      const exists = current.some(
        (item) =>
          normalizeIngredient(item) ===
          normalizeIngredient(ingredient)
      );

      if (exists) {
        return current.filter(
          (item) =>
            normalizeIngredient(item) !==
            normalizeIngredient(ingredient)
        );
      }

      return [...current, ingredient];
    });
  }

  // --------------------------------------
  // ADD SELECTED BROWSE INGREDIENTS
  // --------------------------------------

  function handleAddSelected() {
    if (selectedOptions.length === 0) return;

    const existing = new Set(
      ingredients.map(normalizeIngredient)
    );

    const newIngredients = selectedOptions.filter(
      (item) => !existing.has(normalizeIngredient(item))
    );

    setIngredients((current) => {
      const currentNames = new Set(
        current.map(normalizeIngredient)
      );

      const uniqueNewIngredients = newIngredients.filter(
        (item) =>
          !currentNames.has(normalizeIngredient(item))
      );

      return [...current, ...uniqueNewIngredients];
    });

    setValidationStatus(
      newIngredients.length > 0 ? "success" : "duplicate"
    );

    setValidationMessage({
      key:
        newIngredients.length > 0
          ? "{{count}} verified ingredient(s) added to your pantry."
          : "All selected ingredients are already in your pantry.",
      variables:
        newIngredients.length > 0
          ? { count: newIngredients.length }
          : {},
    });

    setRetryIngredient("");
    setError(null);

    handleCloseBrowser();
  }

  // ======================================
  // SEARCH RECIPES
  // ======================================

  function handleSearch() {
    const cleanedIngredients = ingredients
      .map((ingredient) => ingredient.trim())
      .filter(Boolean);

    if (cleanedIngredients.length === 0) {
      setError({
        key: "Add at least one ingredient to continue.",
        variables: {},
      });

      return;
    }

    // Keep canonical English names for recipe matching.
    savePantryIngredients(cleanedIngredients);

    setError(null);

    if (typeof onSearch === "function") {
      onSearch(cleanedIngredients);
    }
  }

  // ======================================
  // RENDER
  // ======================================

  return (
    <>
      <section
        className={`ingredient-section ${
          isHome ? "ingredient-home" : "ingredient-compact"
        }`}
        dir={isArabic ? "rtl" : "ltr"}
      >
        {/* INPUT SECTION */}

        <div className="ingredient-search-box">
          <div className="ingredient-input-area">
            <div className="ingredient-input-wrapper d-flex align-items-center gap-2">
              <Search
                size={19}
                className="ingredient-search-icon"
              />

              <input
                type="text"
                className="form-control ingredient-input"
                placeholder={
                  isHome
                    ? t("Enter ingredients (e.g. chicken, tomato...)")
                    : t(
                        "Add an ingredient (e.g. garlic, spinach, pasta...)"
                      )
                }
                value={inputValue}
                onChange={(event) => {
                  setInputValue(event.target.value);
                  setShowSuggestions(true);
                  clearValidationFeedback();
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                aria-label={t("Enter an ingredient")}
                aria-autocomplete="list"
                aria-expanded={
                  showSuggestions && inputValue.trim().length >= 2
                }
                disabled={isValidating}
                dir="auto"
              />

              <button
                type="button"
                className="btn ingredient-search-btn"
                onClick={handleAddIngredient}
                disabled={isValidating}
              >
                {isValidating ? (
                  <LoaderCircle
                    size={17}
                    className="ingredient-loading-icon"
                  />
                ) : (
                  t("Add")
                )}
              </button>
            </div>

            {/* AUTOCOMPLETE SUGGESTIONS */}

            {showSuggestions &&
              inputValue.trim().length >= 2 && (
                <div
                  className="ingredient-autocomplete-list"
                  role="listbox"
                  aria-label={t("Verified ingredient suggestions")}
                >
                  <div className="ingredient-autocomplete-heading">
                    <span>
                      {t("Verified ingredient suggestions")}
                    </span>

                    <span>
                      {t("{{count}} found", {
                        count: suggestions.length,
                      })}
                    </span>
                  </div>

                  {suggestions.length > 0 ? (
                    suggestions.map((ingredient) => (
                      <button
                        type="button"
                        key={ingredient}
                        className="ingredient-autocomplete-option"
                        onClick={() =>
                          handleSelectSuggestion(ingredient)
                        }
                        disabled={isValidating}
                        role="option"
                        aria-selected={false}
                      >
                        <span className="ingredient-autocomplete-option-main">
                          <span className="ingredient-autocomplete-option-icon">
                            <Check size={14} />
                          </span>

                          <span dir="auto">
                            {translateIngredient(ingredient)}
                          </span>
                        </span>

                        <span className="ingredient-autocomplete-note">
                          {t("Verified")}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="ingredient-autocomplete-empty">
                      {t(
                        "No verified matches found. Try checking the spelling."
                      )}
                    </div>
                  )}
                </div>
              )}
          </div>

          {/* BASIC INPUT ERROR */}

          {error && (
            <p className="ingredient-error" role="alert">
              {getLocalizedMessage(error)}
            </p>
          )}

          {/* VALIDATION FEEDBACK */}

          {validationMessage && (
            <div
              className={`ingredient-validation-message ${validationStatus}`}
              role={
                validationStatus === "network-error" ||
                validationStatus === "unknown" ||
                validationStatus === "no-recipes"
                  ? "alert"
                  : "status"
              }
            >
              {validationStatus === "checking" ||
              (validationStatus === "network-error" &&
                isValidating) ? (
                <LoaderCircle
                  size={17}
                  className="ingredient-loading-icon"
                />
              ) : validationStatus === "success" ? (
                <Check size={17} />
              ) : (
                <AlertCircle size={17} />
              )}

              <span>
                {getLocalizedMessage(validationMessage)}
              </span>

              {(validationStatus === "network-error" ||
                validationStatus === "no-recipes") &&
                retryIngredient && (
                  <button
                    type="button"
                    className="ingredient-validation-retry"
                    onClick={handleRetryValidation}
                    disabled={isValidating}
                  >
                    {isValidating ? (
                      <LoaderCircle
                        size={14}
                        className="ingredient-loading-icon"
                      />
                    ) : (
                      <RefreshCw size={14} />
                    )}

                    {validationStatus === "no-recipes"
                      ? t("Check again")
                      : t("Retry")}
                  </button>
                )}
            </div>
          )}
        </div>

        {/* PANTRY SECTION */}

        <div className="pantry-box">
          <div className="pantry-header d-flex justify-content-between align-items-center">
            <div className="pantry-title d-flex align-items-center gap-2">
              <i className="bi bi-leaf"></i>

              <span>
                {isHome
                  ? t("Your pantry ingredients")
                  : t("Your ingredients")}
              </span>
            </div>

            <div className="pantry-header-actions">
              {isHome && (
                <button
                  type="button"
                  className="btn browse-ingredients-btn"
                  onClick={handleOpenBrowser}
                >
                  <Search size={15} />
                  <span>{t("Browse Ingredients")}</span>
                </button>
              )}

              {ingredients.length > 0 && (
                <button
                  type="button"
                  className="btn btn-sm clear-ingredients-btn"
                  onClick={handleClearAll}
                >
                  {t("Clear all")}
                </button>
              )}
            </div>
          </div>

          <div className="pantry-content">
            <div className="ingredients-list d-flex flex-wrap gap-2">
              {ingredients.map((ingredient, index) => (
                <IngredientTag
                  key={`${ingredient}-${index}`}
                  ingredient={ingredient}
                  onRemove={() => handleRemoveIngredient(index)}
                />
              ))}

              {ingredients.length === 0 && (
                <p className="empty-pantry">
                  {t("Your ingredients will appear here.")}
                </p>
              )}
            </div>

            {isHome && (
              <button
                type="button"
                className="btn find-recipes-btn w-100"
                onClick={handleSearch}
                disabled={ingredients.length === 0 || isValidating}
              >
                <i className="bi bi-utensils"></i>
                <span>{t("Find matching recipes")}</span>
              </button>
            )}
          </div>
        </div>

        {!isHome && (
          <button
            type="button"
            className="btn compact-search-submit w-100"
            onClick={handleSearch}
            disabled={ingredients.length === 0 || isValidating}
          >
            {t("Find Recipes")}
          </button>
        )}
      </section>

      {/* BROWSE VERIFIED INGREDIENTS MODAL */}

      {isBrowserOpen && (
        <div
          className="ingredient-browser-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseBrowser();
            }
          }}
        >
          <div
            className="ingredient-browser-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ingredient-browser-title"
            dir={isArabic ? "rtl" : "ltr"}
          >
            {/* MODAL HEADER */}

            <div className="ingredient-browser-header">
              <div className="ingredient-browser-heading">
                <div className="ingredient-browser-icon">
                  <i className="bi bi-basket2"></i>
                </div>

                <div>
                  <h3 id="ingredient-browser-title">
                    {t("Browse Ingredients")}
                  </h3>

                  <p>
                    {t(
                      "Choose from ingredients with available recipes."
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="ingredient-browser-close"
                onClick={handleCloseBrowser}
                aria-label={t("Close ingredient browser")}
              >
                <X size={21} />
              </button>
            </div>

            {/* SEARCH AVAILABLE INGREDIENTS */}

            <div className="ingredient-browser-search">
              <Search size={18} />

              <input
                type="text"
                placeholder={t("Search ingredients...")}
                value={ingredientSearch}
                onChange={(event) =>
                  setIngredientSearch(event.target.value)
                }
                aria-label={t("Search available ingredients")}
                dir="auto"
              />

              {ingredientSearch && (
                <button
                  type="button"
                  className="ingredient-browser-clear-search"
                  onClick={() => setIngredientSearch("")}
                  aria-label={t("Clear search")}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* INGREDIENT SUMMARY */}

            <div className="ingredient-browser-summary">
              <span>
                {t("{{count}} verified ingredients available", {
                  count: filteredIngredients.length,
                })}
              </span>

              <span className="ingredient-selected-count">
                {t("{{count}} selected", {
                  count: selectedOptions.length,
                })}
              </span>
            </div>

            {/* VERIFIED INGREDIENTS */}

            <div className="ingredient-browser-list">
              {filteredIngredients.length === 0 ? (
                <div className="ingredient-browser-state">
                  <p>
                    {t("No matching ingredients found.")}
                  </p>

                  <span>
                    {t("Try another search term.")}
                  </span>
                </div>
              ) : (
                filteredIngredients.map((ingredient) => {
                  const isSelected = selectedOptions.some(
                    (item) =>
                      normalizeIngredient(item) ===
                      normalizeIngredient(ingredient)
                  );

                  return (
                    <label
                      key={ingredient}
                      className={`ingredient-browser-option ${
                        isSelected ? "is-selected" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() =>
                          handleToggleOption(ingredient)
                        }
                      />

                      <span className="ingredient-option-check">
                        {isSelected && <Check size={14} />}
                      </span>

                      <span
                        className="ingredient-option-name"
                        dir="auto"
                      >
                        {translateIngredient(ingredient)}
                      </span>
                    </label>
                  );
                })
              )}
            </div>

            {/* MODAL FOOTER */}

            <div className="ingredient-browser-footer">
              <button
                type="button"
                className="ingredient-browser-cancel"
                onClick={handleCloseBrowser}
              >
                {t("Cancel")}
              </button>

              <button
                type="button"
                className="ingredient-browser-add"
                onClick={handleAddSelected}
                disabled={selectedOptions.length === 0}
              >
                <Check size={17} />
                {t("Add selected ({{count}})", {
                  count: selectedOptions.length,
                })}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default IngredientInput;
