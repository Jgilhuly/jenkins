import { LinkResult } from "@/components/command-palette/models";
import { JenkinsSearchSource, ThemeSource } from "./datasources";
import debounce from "lodash/debounce";
import * as Symbols from "./symbols";
import makeKeyboardNavigable from "@/util/keyboard";
import { xmlEscape } from "@/util/security";
import { createElementFromHtml } from "@/util/dom";
import { groupResultsByCategory } from "@/components/command-palette/utils";

const datasources = [ThemeSource, JenkinsSearchSource];

function init() {
  const i18n = document.getElementById("command-palette-i18n");
  const headerCommandPaletteButton = document.getElementById(
    "root-action-SearchAction",
  );
  if (headerCommandPaletteButton === null) {
    return; // no JenkinsHeader, no h:searchbox
  }
  const commandPalette = document.getElementById("command-palette");
  const commandPaletteWrapper = commandPalette.querySelector(
    ".jenkins-command-palette__wrapper",
  );
  const commandPaletteInput = document.getElementById("command-bar");
  const commandPaletteSearchBarContainer = commandPalette.querySelector(
    ".jenkins-command-palette__search",
  );
  const searchResults = document.getElementById("search-results");
  const searchResultsContainer = document.getElementById(
    "search-results-container",
  );

  const hoverClass = "jenkins-command-palette__results__item--hover";

  // Store action results for execution
  let actionResults = [];

  // Get all interactive elements (both links and buttons)
  function getInteractiveElements() {
    return Array.from(searchResults.querySelectorAll("a, button"));
  }

  makeKeyboardNavigable(
    searchResultsContainer,
    getInteractiveElements,
    hoverClass,
    () => {},
    () => commandPalette.open,
  );

  // Events
  headerCommandPaletteButton.addEventListener("click", function () {
    if (commandPalette.hasAttribute("open")) {
      hideCommandPalette();
    } else {
      showCommandPalette();
    }
  });

  commandPaletteWrapper.addEventListener("click", function (e) {
    if (e.target !== e.currentTarget) {
      return;
    }

    hideCommandPalette();
  });

  function renderResults() {
    const query = commandPaletteInput.value;
    let results;

    // Always include all datasources, even when query is empty
    results = Promise.all(datasources.map((ds) => ds.execute(query))).then(
      (e) => e.flat(),
    );

    // Add help link when query is empty
    if (query.length === 0) {
      results = results.then((allResults) => {
        return [
          LinkResult({
            icon: Symbols.HELP,
            type: "symbol",
            label: i18n.dataset.getHelp,
            url: document.querySelector("body").dataset.searchHelpUrl,
            isExternal: true,
            group: null,
          }),
          ...allResults,
        ];
      });
    }

    results.then((results) => {
      results = groupResultsByCategory(results);

      // Clear current search results and action results
      searchResults.innerHTML = "";
      actionResults = [];

      if (query.length === 0 || Object.keys(results).length > 0) {
        for (const [group, items] of Object.entries(results)) {
          if (group !== "null") {
            const heading = document.createElement("p");
            heading.className = "jenkins-command-palette__results__heading";
            heading.innerText = group;
            searchResults.append(heading);
          }

          items.forEach(function (obj) {
            const element = createElementFromHtml(obj.render());
            element.addEventListener("mouseenter", (e) => itemMouseEnter(e));
            
            // Handle action results (buttons) vs link results (anchors)
            if (obj.execute) {
              // Store the result object for later execution
              const actionIndex = actionResults.length;
              actionResults.push(obj);
              element.dataset.actionIndex = actionIndex.toString();
              element.addEventListener("click", (e) => {
                e.preventDefault();
                obj.execute();
                hideCommandPalette();
              });
            }
            
            searchResults.append(element);
          });
        }

        updateSelectedItem(0);
      } else {
        const label = document.createElement("p");
        label.className = "jenkins-command-palette__info";
        label.innerHTML =
          "<span>" +
          i18n.dataset.noResultsFor +
          "</span> " +
          xmlEscape(commandPaletteInput.value);
        searchResults.append(label);
      }

      searchResultsContainer.style.height = searchResults.offsetHeight + "px";
      debouncedSpinner.cancel();
      commandPaletteSearchBarContainer.classList.remove(
        "jenkins-search--loading",
      );
    });
  }

  const debouncedSpinner = debounce(() => {
    commandPaletteSearchBarContainer.classList.add("jenkins-search--loading");
  }, 150);

  const debouncedLoad = debounce(() => {
    renderResults();
  }, 150);

  commandPaletteInput.addEventListener("input", () => {
    debouncedSpinner();
    debouncedLoad();
  });

  // Helper methods for visibility of command palette
  function showCommandPalette() {
    commandPalette.showModal();
    commandPaletteInput.focus();
    commandPaletteInput.setSelectionRange(0, commandPaletteInput.value.length);

    renderResults();
  }

  function hideCommandPalette() {
    commandPalette.setAttribute("closing", "");

    commandPalette.addEventListener(
      "animationend",
      () => {
        commandPalette.removeAttribute("closing");
        commandPalette.close();
      },
      { once: true },
    );
  }

  function itemMouseEnter(item) {
    let hoveredItems = document.querySelector("." + hoverClass);
    if (hoveredItems) {
      hoveredItems.classList.remove(hoverClass);
    }

    item.target.classList.add(hoverClass);
  }

  function updateSelectedItem(index, scrollIntoView = false) {
    const elements = getInteractiveElements();
    const maxLength = elements.length;
    const hoveredItem = document.querySelector("." + hoverClass);

    if (hoveredItem) {
      hoveredItem.classList.remove(hoverClass);
    }

    if (index < maxLength) {
      const element = elements[index];
      element.classList.add(hoverClass);

      if (scrollIntoView) {
        element.scrollIntoView();
      }
    }
  }
}

export default { init };
