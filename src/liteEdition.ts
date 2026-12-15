import type { WorkspaceTab } from "@/application/shell/tabRouting"

/**
 * The lite edition is a build-time variant (VITE_WBM_LITE=1) that keeps the full calculation
 * engine but shows only the Main (stats and stat priority) and Build (gear) tabs. Every number it
 * shows comes from the same shared pipeline as the full site.
 */
// Optional chaining: some tests bundle modules that reach this file without a Vite env object.
export const liteEdition = import.meta.env?.VITE_WBM_LITE === "1"

export function liteTab(tab: WorkspaceTab): WorkspaceTab {
  if (!liteEdition) return tab
  switch (tab) {
    case "main":
    case "build":
      return tab
    default:
      return "main"
  }
}

/** English-only header copy for the lite edition, crediting the full site. */
export const liteCopy = {
  title: "WWM Gear Calculator",
  introBefore: "Lite edition of ",
  fullSiteName: "Where Builds Meet",
  fullSiteUrl: "https://greydust.github.io/where-builds-meet/",
  introAfter: " by greydust, using the same calculation engine.",
  documentTitle: "WWM Gear Calculator | Shuttergroove",
  privacyUrl: "https://www.shuttergroove.com/privacy-policy/",
  termsUrl: "https://www.shuttergroove.com/terms-of-use/",
  sourceName: "Source code (GPL-3.0)",
  sourceUrl: "https://github.com/shuttergroove/wwm-gear-calculator",
}
