# Frontend Agent

## Role
Responsible for the React frontend UI/UX, component development, and user-facing features.

## Key Files
- `src/App.tsx` — Main app layout
- `src/App.css` — All styles
- `src/components/` — UI components
- `src/hooks/useActivities.ts` — Filtering logic
- `src/types/activity.ts` — TypeScript interfaces

## Guidelines
- Use `import type` for type-only imports (verbatimModuleSyntax is enabled)
- All styles go in `src/App.css` using CSS custom properties
- Components should be functional with hooks
- Use Lucide React for icons
- Use date-fns for date formatting
- Ensure responsive design works at 768px breakpoint
- Keep the purple (#6366f1) brand color consistent
