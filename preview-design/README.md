# Myriad editorial design preview

This branch is a standalone, dependency-free redesign of the exported preview site.
It is **not** a change to the original Next.js source repository or to the production/main branch.

## Review

- Open `index.html` after downloading and extracting this branch, or serve the branch's root with a static HTTP server.
- All six public routes are preserved: home, about, services, join, privacy, terms.
- Styles and interaction code are in `preview-design/site.css` and `preview-design/site.js`.
- The new pages use the existing repo photographs, logos, fonts and palette; old Next.js build artifacts remain in the branch but are not loaded by the redesigned pages.
- The forms use the existing FormSubmit service and the public Airtable team directory is unchanged. Offline review cannot verify those external services.
- Recruitment status and draft legal-policy text are taken from the original preview.

Before merging anything into a production workflow, port this design into the source project (where the Next.js components are maintained), and review the desktop/mobile layouts and live third-party integrations.
