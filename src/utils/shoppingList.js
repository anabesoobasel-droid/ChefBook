
const SHOPPING_LIST_STORAGE_KEY = "chefbook_shopping_list_v1";

function normalizeName(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function saveShoppingList(items) {
  try {
    if (typeof window === "undefined") return false;

    localStorage.setItem(
      SHOPPING_LIST_STORAGE_KEY,
      JSON.stringify(items)
    );

    window.dispatchEvent(
      new CustomEvent("chefbook-shopping-list-updated", {
        detail: { items },
      })
    );

    return true;
  } catch (error) {
    console.error("Could not save shopping list:", error);
    return false;
  }
}

export function getShoppingList() {
  try {
    if (typeof window === "undefined") return [];

    const saved = localStorage.getItem(SHOPPING_LIST_STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not read shopping list:", error);
    return [];
  }
}

export function addIngredientsToShoppingList(
  ingredients,
  { recipeId, recipeName } = {}
) {
  const currentItems = getShoppingList();

  const itemsMap = new Map(
    currentItems.map((item) => [
      normalizeName(item.name),
      item,
    ])
  );

  let added = 0;
  let alreadyExists = 0;

  const currentRecipeId = recipeId
    ? String(recipeId)
    : null;

  const currentRecipeName = recipeName
    ? String(recipeName)
    : null;

  (Array.isArray(ingredients) ? ingredients : []).forEach(
    (item) => {
      const name =
        typeof item === "string"
          ? item.trim()
          : String(item?.ingredient || item?.name || "").trim();

      const key = normalizeName(name);

      if (!name || !key) return;

      const measure =
        typeof item === "object" && item !== null
          ? String(item.measure || "").trim()
          : "";

      const existing = itemsMap.get(key);

      if (existing) {
        alreadyExists += 1;

        const recipeIds = [
          ...(Array.isArray(existing.recipeIds)
            ? existing.recipeIds
            : []),
        ];

        const recipeNames = [
          ...(Array.isArray(existing.recipeNames)
            ? existing.recipeNames
            : []),
        ];

        if (
          currentRecipeId &&
          !recipeIds.includes(currentRecipeId)
        ) {
          recipeIds.push(currentRecipeId);
        }

        if (
          currentRecipeName &&
          !recipeNames.includes(currentRecipeName)
        ) {
          recipeNames.push(currentRecipeName);
        }

        itemsMap.set(key, {
          ...existing,
          measure: existing.measure || measure,
          recipeIds,
          recipeNames,
        });

        return;
      }

      added += 1;

      itemsMap.set(key, {
        id: key,
        name,
        measure,
        purchased: false,
        recipeIds: currentRecipeId ? [currentRecipeId] : [],
        recipeNames: currentRecipeName ? [currentRecipeName] : [],
        createdAt: new Date().toISOString(),
      });
    }
  );

  const updatedItems = [...itemsMap.values()];
  const success = saveShoppingList(updatedItems);

  return {
    success,
    added,
    alreadyExists,
    items: updatedItems,
  };
}

export function setShoppingListItemPurchased(id, purchased) {
  const items = getShoppingList().map((item) =>
    item.id === id
      ? { ...item, purchased: Boolean(purchased) }
      : item
  );

  return saveShoppingList(items);
}

export function toggleShoppingListItem(id) {
  const items = getShoppingList().map((item) =>
    item.id === id
      ? { ...item, purchased: !item.purchased }
      : item
  );

  return saveShoppingList(items);
}

export function removeShoppingListItem(id) {
  const items = getShoppingList().filter(
    (item) => item.id !== id
  );

  return saveShoppingList(items);
}

export function clearShoppingList() {
  return saveShoppingList([]);
}
