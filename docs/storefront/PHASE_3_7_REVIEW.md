# The Gift, The Collection Finale and The Maison

Run `pnpm dev --hostname 127.0.0.1 -p 3145`. Open [The Gift](http://127.0.0.1:3145/storefront-lab#gift), [The Collection Finale](http://127.0.0.1:3145/storefront-lab#finale), [The Maison](http://127.0.0.1:3145/storefront-lab#maison) or [technical review](http://127.0.0.1:3145/storefront-lab?review=1).

## Gift presentation

S11 follows The Ingredients. The warm brown ground supports two approved 3:2 photographs. Campaign 14 shows the closed case and envelope. Campaign 15 shows the open case with NOCTIS, pale cradle, message card and ribbon. Campaign 15 retains its role as the approved open presentation. The interaction begins closed so visitors can choose to reveal the interior. The photographic details describe what appears in the image. They carry no commercial availability or materials specification.

The Presentation concept puts the introduction beside the complete case photograph and keeps the controls immediately beneath it. The Unboxing concept centers the photograph but pushes the controls down. The Personal Gesture concept uses reversed alignment and an open case to emphasize the card. Browser captures of all three accompany the review. The split is the recommended direction. On narrower screens the headline, uncropped photo, controls and disclosure follow the same reading order.

Native radios preserve keyboard and touch behavior. The observer defers the first image until approach. The next image loads on selection. The active radio owns the requested state while the image and caption report the last available photograph. Retry remounts a failed request. Motion uses a short opacity transition and can be disabled. Without JavaScript the two native disclosures contain their own photographs and descriptions.

## Finale and Maison

S12 follows the gift. Campaigns 16 and 17 keep the bottle lineups intact. The finale shares the responsive sizes and files with The Twelve Signatures, allowing the browser to reuse the matching rendition. The single photograph stands above the closing copy. Discover the Collection returns to the four environments. Explore all fragrances returns to the interactive shelf.

The Maison uses the approved slogan, monogram and vector wordmark. The sentence “VANTÈRE composes fragrance through contrasts of light, shadow and texture” and the gift presentation captions are working copy for owner review. The editorial footer gives the house statement and navigation distinct space. The Monumental Wordmark concept puts the closing mark first in scale, while The Final Signature centers the house statement and uses a smaller mark. The selected editorial layout keeps the groups easy to scan on desktop and mobile. All links remain visible without scripts.

The existing header still targets #maison, and the no-script mobile Menu still targets #explore. The flagship owns #noctis. The anatomy introduction uses #anatomy-intro, and Discover NOCTIS still leads to #anatomy. Back to top lands on the focusable #top wrapper without sending a replay event. The regression checks require exactly one target for every rendered fragment.

## S10 and future integrations

Phase 3.3 already exposes eight NOCTIS construction details. The crown, atomizer, collar and glass base cover the S10 material subjects using the existing crown macro, campaign 10 and campaign 09. The spatial rack focus and seam match remain future motion work. The homepage goes directly from S09 to S11.

For Phase 4, retain the two HTML states and their captions as permanent fallbacks. Bind a spatial viewer to the same case states once an approved model exists. For Phase 16, treat the current card location as a packaging reference only. Personalization requires a separate commercial flow and validation.

## Verification

In review mode, Gift review links to the live case controls. The viewer can inspect the current source and dimensions, display approved bounds, simulate failure and reset. Finale review reports the selected source, viewport and footer link count. The review archive contains the actual captures, reliability logs, local performance reports and public checks. Browser usability tests use emulated viewports. Manual screen-reader and physical-device work requires access to those devices.

The first live regression run also exposed a timing race in the public motion assertion. With a slow image load, the finite entrance could finish before the test counted current animations. The test now observes actual animation start events during navigation and checks that reduced-motion sessions have neither start events nor active animations. The public page code and screenshot capture conditions are unchanged.

The follow-up CI run also caught a WebKit decode interruption in the existing AZURE recovery case. The check now waits for the selected three-quarter candidate to decode and still requires a valid AZURE image. A failed or stale candidate cannot satisfy the assertion.

Validation after the correction: the AZURE recovery case passed three consecutive times in each of Chromium, Firefox and WebKit. The complete studio suite passed 159 of 159 cases across those engines, and `pnpm check` passed all formatting, lint, type, unit, production build and 90 production-browser checks.
