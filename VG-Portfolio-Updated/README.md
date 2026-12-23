# Vinayak Gopakumar — Portfolio
Static website with no build step or external JavaScript dependencies.

## Preview locally
Extract the ZIP, open the extracted folder in your terminal, then run:

    python -m http.server 8000

Open http://localhost:8000/. Directly opening index.html may also work, but a local HTTP server is recommended.

## Deploy to Vercel
1. Extract the ZIP and upload the files and assets folder to the root of a GitHub repository (not inside an extra nested folder).
2. Import that repository into Vercel.
3. Set Framework Preset to Other. Leave Build Command and Install Command blank. Set Output Directory to "." if Vercel asks for one.
4. Deploy. From the Vercel project, add your custom domain if required.

## Files
- index.html — all page markup and case-study views
- style.css — responsive layout, light/dark palettes
- landscape.js — animated ink mountain shader, birds, cursor depth and theme controls
- reflective-cards.js — responsive reflective cards and centered Selected Work link
- navigation.js — hash-based navigation, project archive and About page (no server rewrites required)
- footer-grove.js — a painted full-width tree grove and occasional six-frame dog sprite animation
- assets/ — original local project preview artwork

The site defaults to light mode. All artwork is local. The live Pune Metro, Montwin and JJ Interiors buttons open their respective external websites. WebGL2 is used for the landscape and reflective materials, with CSS fallback if unsupported. The footer animation is disabled when reduced motion is requested.

The Pune Metro, Montwin and JJ Interiors covers combine screenshots captured from the live project websites with newly generated atmospheric backgrounds. Cooked retains an illustrative project preview and may be replaced with final design exports when available. Cooked is available only in All work. Krisp is a packaging concept shown in both Selected Work and All Work with its original front and back images; its nutrition and production information are illustrative. The footer uses a full-aspect-ratio transparent WebP forest illustration and independent dog sprite canvas, with animation stopped when the footer is not visible or reduced motion is enabled. Case pages share cinematic ink-ridge artwork. Email, Behance and Instagram links are included.


## Portfolio update
The Pune Metro wireframes were reconstructed from the two supplied redesign screens. They illustrate the layout and are not early process evidence. No original app comparison or user testing data was supplied. Montwin swatches are visual references. The About page includes the supplied portrait and a new one-page design résumé. Review the résumé before publishing.

## Browser checks before release
Check the light and dark covers at 320, 390, 768 and 1366 CSS pixels. Follow Selected work and All Works, open each project, and check keyboard focus and Back navigation. Open the full-size sketch, download the résumé and verify the email and social links. Check reduced motion, landscape orientation and text zoom on a physical phone.
