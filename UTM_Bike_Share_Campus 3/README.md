# UTM Bike Share

This is a high-fidelity, responsive front end for the CCT 333 UTM Bike Share prototype. The eight prototype pages follow the low-fidelity Figma flow. About the project links to seven portfolio pages for the UTM Flexible Last-Mile Mobility Pilot.

The trip planner uses the storyboard example of 3 bikes at the pickup hub and 2 return spaces at UTM. Station locations and availability are illustrative. Search and registration feedback run in the browser. The registration form sends and stores no account details. The colour theme and collected campus stamps can be saved on the device.

## My contribution — Lei Fan
Designed the interactive campus map and bike pickup-and-return experience, and contributed to card sorting, tree testing and Figma prototyping.

## Open locally

Extract the full archive and open `index.html` in a browser. Keep the `assets` and `project` folders next to `index.html`. No installation, build, or sign-in is needed.

Select **Display** in the header to choose Cream, Paper, or Night on the current page. Select **Done** or press **Esc** to close the settings. The site uses its own links to carry the theme between pages when opened from disk or when browser storage is unavailable.

## Play the bike-share demo

Open **Map & search → Play bike-share demo**. The character starts on foot at the nearby residential hub. Use WASD, the arrow keys, or click/tap the terrain to move. Press **E** or select the on-screen action at a station.

1. Borrow a bike at the residential hub. The rider and return reminder appear and the pickup count goes down.
2. Ride to the UTM campus hub. **Go to return docks** follows a route to the station. You can also ride there manually.
3. Return the bike to an open dock. The return count goes down and the character is back on foot.

The map cards reflect the current demo. Leaving the scene for the map lets you resume the same ride. **Reset demo** restores the starting scenario after a completed ride. Reloading the page also starts a new simulation. The trip planner continues to show the storyboard's example counts.

**Music** on the map plays or pauses the original ambient track *Quiet Paths*. The music button stays available during the ride. The track is bundled for offline use and may be used free of charge without attribution.

The **Explore campus buildings** section on the map contains the paper campus, building directory, and entry points for the stamp hunt. Station names and visual style follow the portfolio map. Station placement in the game is illustrative.

## Publish on GitHub Pages

1. Place the extracted contents at the root of the repository, with `index.html` and `.nojekyll` next to the `assets` folder.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose your publishing branch, such as `main`, select **/ (root)**, and save.

[GitHub Pages publishing source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Original portfolio accessibility checks

The front end was designed toward WCAG 2.2 AAA. It uses a skip link, semantic landmarks and headings, labelled fields, linked breadcrumbs, visible focus indicators, a text equivalent for the schematic map, and three colour themes. Main custom pointer controls are styled with a 44 CSS pixel minimum in each dimension. Registration errors include field-level text and links that move focus to the relevant field.

The colour checks measured the minimum across the foreground and background pairs used for normal text, controls, and focus outlines.

| Theme | Normal text | Focus outline | Control boundary |
|---|---:|---:|---:|
| Cream | 7.61:1 | 7.13:1 | 5.17:1 |
| Paper | 7.50:1 | 7.03:1 | 5.10:1 |
| Night | 8.43:1 | 8.65:1 | 7.49:1 |

The original source checks covered the eight prototype pages, their relative links, images, labels, and breadcrumb trails. JavaScript checks exercised the Display dialog, theme changes between pages, the offline storage fallback, route options, search results, and practice registration feedback. A full AAA conformance assessment must cover all applicable criteria for the complete pages and tasks.

[WCAG 2.2 recommendation](https://www.w3.org/TR/WCAG22/)

## Assets

The illustrations and line icons are original SVGs. The bundled Noto font subsets and their license are in `assets/fonts`.
