/**
 * Theme definitions for Jenkins
 */

export const themes = [
  {
    id: "light",
    name: "Light",
    description: "Default Jenkins theme",
  },
  {
    id: "dark",
    name: "Dark",
    description: "Dark background with light text",
  },
  {
    id: "high-contrast",
    name: "High Contrast",
    description: "Enhanced contrast for accessibility",
  },
  {
    id: "blue",
    name: "Blue",
    description: "Blue accent theme",
  },
  {
    id: "green",
    name: "Green",
    description: "Green accent theme",
  },
  {
    id: "auto",
    name: "Auto",
    description: "Follows system preference",
  },
];

/**
 * Get all available themes
 * @returns {Array} Array of theme objects
 */
export function getThemes() {
  return themes;
}

/**
 * Get a theme by ID
 * @param {string} id - Theme ID
 * @returns {Object|undefined} Theme object or undefined if not found
 */
export function getTheme(id) {
  return themes.find((theme) => theme.id === id);
}

/**
 * Get the default theme ID
 * @returns {string} Default theme ID
 */
export function getDefaultTheme() {
  return "light";
}
