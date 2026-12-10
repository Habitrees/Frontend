# Shared sidebar navigation

The pathless route in `src/app/router.tsx` wraps the two internal screens shipped in this snapshot, `/garden` and `/my-habits`. The landing, about, FAQ and authentication routes (including registration and password recovery steps) remain siblings outside the layout.

## Structure and behavior

- `src/app/layout/SidebarLayout.tsx` owns the responsive layout, route links and open state. At 1100 CSS pixels and wider the 288-pixel RTL panel is fixed and initially closed. Collapsing it gives the space back to the page. Its state survives internal navigation.
- On narrower screens a native modal dialog opens over the page up to 288px wide (90vw on smaller devices). The scrollbar track is hidden while the panel remains scrollable by keyboard, touch and wheel. Escape, the in-panel button, the backdrop or selecting a link dismiss it. Navigating with browser history or crossing the breakpoint also closes the drawer.
- `SidebarToggle.tsx` reads the typed `SidebarControls` outlet context. The garden and habits headers each render one toggle. When adding another internal route, nest it under the same layout and render the toggle in its header.
- The panel uses the requested reduced menu and places the account username above its destinations. Icons reuse the existing garden SVGs. Routes absent from this snapshot appear disabled. Selecting a real link updates the active item using React Router. The active route uses the solid brand surface without an additional arrow.
- Login and registration set the username from the validated server response. The frontend keeps only this non-sensitive display value in `localStorage`, so it survives reloads and reopening the browser and is removed during logout. Access and refresh tokens are not stored there.
- The garden-specific drawer and the habits tablet/bottom navigation have been removed. Page actions, the habit card menus and the garden picker continue to belong to their respective features.

Logout uses the existing shared Axios client, CSRF token and Django refresh cookie with POST /api/auth/token/blacklist/. Success clears the session and replaces the current route with /login. A failed request retains the session and offers a retry.

## Visual design

The account card uses the existing pink flower illustration, a decorative username initial and the project sage palette. The current route uses the solid brand-dark surface with white text. Logout sits below the flexible navigation area. The drawer respects reduced motion, logical RTL spacing and keyboard focus. The short-height mobile test checks that logout remains reachable and the panel fits horizontally.

When the panel opens, the header menu trigger becomes visually hidden while remaining mounted for native dialog focus restoration. A dedicated close button is available inside the account card on mobile and desktop. Route selection does not dismiss the panel; only its close button, Escape, the mobile backdrop or the header toggle changes its open state.

## Review checklist

- [x] Compared the supplied design export with existing components and assets. Colors and typography reference the current project tokens.
- [x] Checked the routing against the public/authentication exclusions and retained the existing providers and internal URLs.
- [x] Kept each page's main heading, gave decorative images empty alt text, named the navigation and buttons, and associated the trigger with the panel. Native dialog semantics provide modal focus containment.
- [x] Added English-named Playwright tests in `e2e/sidebar.spec.ts` for exclusions, desktop toggling and routing, mobile/tablet navigation, Escape, focus restoration and viewport changes.
- Backend, database, deployment and Figma editing have no changes for this task.

## Verify

Run `npm ci`, `npm run lint`, `npm run build` and `npm run test:e2e` from the project root. To run the sidebar suite alone, use `npm run test:e2e -- e2e/sidebar.spec.ts`.

## Verification

Lint and production build passed. Vite reported its bundle-size advisory. Chromium E2E: 66 passed, 4 skipped (live Django and registration simulation). The sidebar suite covers username restoration through refresh, in-panel closing, focus restoration, route state, logout and short mobile heights. Desktop and mobile panel rendering was inspected. The logout test uses intercepted API responses. The preview uses an example username.

