import { LinkResult, ActionResult } from "./models";
import Search from "@/api/search";
import { getThemes } from "@/components/themes";
import { getCurrentTheme, applyTheme } from "@/components/themes/manager";
import * as Symbols from "./symbols";

export const JenkinsSearchSource = {
  execute(query) {
    const rootUrl = document.head.dataset.rooturl;

    function correctAddress(url) {
      if (url.startsWith("/")) {
        url = url.substring(1);
      }

      return rootUrl + "/" + url;
    }

    return Search.search(query).then((rsp) =>
      rsp.json().then((data) => {
        return data["suggestions"].slice().map((e) =>
          LinkResult({
            icon: e.icon,
            type: e.type,
            label: e.name,
            url: correctAddress(e.url),
            group: e.group,
          }),
        );
      }),
    );
  },
};

export const ThemeSource = {
  execute(query) {
    const currentTheme = getCurrentTheme();
    const themes = getThemes();
    const queryLower = query.toLowerCase().trim();

    // Filter themes by name matching query
    const matchingThemes = themes.filter((theme) => {
      if (queryLower.length === 0) {
        return true; // Show all themes when query is empty
      }
      return theme.name.toLowerCase().includes(queryLower) ||
             theme.description.toLowerCase().includes(queryLower);
    });

    return Promise.resolve(
      matchingThemes.map((theme) =>
        ActionResult({
          icon: Symbols.THEME,
          type: "symbol",
          label: theme.name,
          onClick: () => {
            applyTheme(theme.id);
          },
          group: "Themes",
          isActive: theme.id === currentTheme,
        }),
      ),
    );
  },
};
