# Vinayak Gopakumar | Design portfolio

A static HTML, CSS and JavaScript site. Deploy this directory at the domain root. No package install or build command is needed.

The homepage features four projects. The Work archive contains six. Project pages use ordinary links and the previous hash routes redirect to the equivalent pages. The next-project links form a loop in archive order.

All pages use a permanent dark palette. The footer uses an AI-generated night valley illustration. Landscape motion and the footer animation respect reduced motion. The homepage uses the bundled ridge artwork if WebGL2 is unavailable.

## Editing

Keep homepage and archive captions in sync when replacing a cover. Each project has a 720px and a 1440px WebP. Update the individual HTML file and the previous project’s next link when changing the order. The canonical domain and social image paths are in each HTML head and sitemap.xml.

The presentation covers are mockups. Near Doc is a portfolio concept. Pune Metro wireframes were reconstructed from the final screens. The original live project links and existing résumé were retained. Landscape shader adapted from the supplied ryanonline1234 / ease-atlas MIT component.

## Prototype URLs

Edit only `prototypes.js` to add the public HTTPS links for AeroFarms and Near Doc. Each link becomes visible on its case study when the corresponding string is filled. Blank entries stay hidden.
