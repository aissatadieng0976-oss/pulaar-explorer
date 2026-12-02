import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { FavoriteItem, FavoriteItemType } from '../types/pulaar';

const STORAGE_KEY_FAVORITES = 'pulaar_gpt_favorites_v1';

export type FavoriteItemInput = Omit<FavoriteItem, 'id' | 'savedAt'>;

export function buildFavoriteKey(type: FavoriteItemType, itemId: string): string {
  return `${type}:${itemId}`;
}

interface FavoritesContextValue {
  favorites: FavoriteItem[];
  focusedFavoriteId: string | null;
  setFocusedFavoriteId: (id: string | null) => void;
  isFavorite: (type: FavoriteItemType, itemId: string) => boolean;
  toggleFavorite: (input: FavoriteItemInput) => boolean;
  removeFavorite: (id: string) => void;
  clearFavorites: () => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function loadStoredFavorites(): FavoriteItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FAVORITES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FavoriteItem =>
        Boolean(
          item &&
            typeof item.id === 'string' &&
            typeof item.itemId === 'string' &&
            (item.type === 'corpus' || item.type === 'culture') &&
            typeof item.pulaarText === 'string'
        )
    );
  } catch {
    return [];
  }
}

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(loadStoredFavorites);
  const [focusedFavoriteId, setFocusedFavoriteId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  const isFavorite = useCallback(
    (type: FavoriteItemType, itemId: string) => {
      const key = buildFavoriteKey(type, itemId);
      return favorites.some((fav) => fav.id === key);
    },
    [favorites]
  );

  const toggleFavorite = useCallback((input: FavoriteItemInput): boolean => {
    const key = buildFavoriteKey(input.type, input.itemId);
    let added = false;
    setFavorites((prev) => {
      const exists = prev.some((fav) => fav.id === key);
      if (exists) {
        added = false;
        return prev.filter((fav) => fav.id !== key);
      }
      added = true;
      const newFav: FavoriteItem = {
        ...input,
        id: key,
        savedAt: new Date().toISOString(),
      };
      return [newFav, ...prev];
    });
    return added;
  }, []);

  const removeFavorite = useCallback((id: string) => {
    setFavorites((prev) => prev.filter((fav) => fav.id !== id));
    setFocusedFavoriteId((current) => (current === id ? null : current));
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    setFocusedFavoriteId(null);
  }, []);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        focusedFavoriteId,
        setFocusedFavoriteId,
        isFavorite,
        toggleFavorite,
        removeFavorite,
        clearFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return ctx;
}
