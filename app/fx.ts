/** Where the home hero's scroll scene runs (components/HeroScene): wide screens,
    motion allowed. The head script in app/document.tsx sets .fx on <html> for
    it before the first paint, so the scene's layout is there from the start
    and nothing shifts. */
export const FX_MEDIA = "(min-width: 901px) and (prefers-reduced-motion: no-preference)";
