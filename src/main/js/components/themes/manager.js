import { getTheme, getDefaultTheme } from "./index";
import jenkinsLocalStorage from "@/util/jenkinsLocalStorage";

const THEME_STORAGE_KEY = "theme";
let mediaQueryListener = null;

/**
 * Apply a theme by setting data-theme attribute and CSS variables
 * @param {string} themeId - Theme ID to apply
 */
export function applyTheme(themeId) {
  const theme = getTheme(themeId);
  if (!theme) {
    console.warn(`Theme "${themeId}" not found, using default`);
    applyTheme(getDefaultTheme());
    return;
  }

  const root = document.documentElement;

  // Remove existing media query listener if any
  if (mediaQueryListener) {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.removeEventListener("change", mediaQueryListener);
    mediaQueryListener = null;
  }

  // Handle "auto" theme by detecting system preference
  if (themeId === "auto") {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const updateAutoTheme = () => {
      const prefersDark = mediaQuery.matches;
      root.setAttribute("data-theme", prefersDark ? "dark" : "light");
    };
    updateAutoTheme();
    mediaQueryListener = updateAutoTheme;
    mediaQuery.addEventListener("change", mediaQueryListener);
  } else {
    root.setAttribute("data-theme", themeId);
  }

  // Store the selected theme ID
  setCurrentTheme(themeId);
}

/**
 * Get the current theme ID from localStorage
 * @returns {string} Current theme ID or default
 */
export function getCurrentTheme() {
  return jenkinsLocalStorage.getGlobalItem(THEME_STORAGE_KEY, getDefaultTheme());
}

/**
 * Set the current theme ID in localStorage
 * @param {string} themeId - Theme ID to save
 */
export function setCurrentTheme(themeId) {
  jenkinsLocalStorage.setGlobalItem(THEME_STORAGE_KEY, themeId);
}

/**
 * Initialize theme on page load
 * Applies saved theme or default
 */
export function initTheme() {
  const savedTheme = getCurrentTheme();
  applyTheme(savedTheme);
}
