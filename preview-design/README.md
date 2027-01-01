# Myriad editorial design preview

This branch is a standalone, dependency-free redesign of the exported preview site.
It is **not** a change to the original Next.js source repository or to the production/main branch.

## Review

- Open `index.html` after downloading and extracting this branch, or serve the branch's root with a static HTTP server.
- All six public routes are preserved: home, about, services, join, privacy, terms.
- Styles and interaction code are in `preview-design/site.css` and `preview-design/site.js`.
- The new pages use the existing repo photographs, logos, fonts and palette; old Next.js build artifacts remain in the branch but are not loaded by the redesigned pages.
- The contact form retains the existing FormSubmit service. The original Airtable team-directory link (https://airtable.com/embed/appiuKR8imkO1tagD/shrt3jfuhItSEm3uI) returned “This private share link is no longer available” during the review, so the empty embed was removed from the redesigned About page. The team section uses the original cohort photo and a contact link. Restore the directory when a valid public share URL is provided.
- Recruitment status and draft legal-policy text are taken from the original preview.

Before merging anything into a production workflow, port this design into the source project (where the Next.js components are maintained), and review the desktop/mobile layouts and live third-party integrations.

## Refined second pass

The design keeps the original ink, paper, gold and purple palette and typefaces. It replaces decorative frames, panels and repeated rules with a geometric cover motif, clean typography, one open service index, and smaller purposeful motion with reduced-motion handling.
