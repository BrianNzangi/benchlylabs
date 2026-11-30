/**
 * Returns the visitor to the tool header and toolbar once a file finishes
 * inspecting. Tool pages call this from the inspect request's onSuccess.
 */
export function scrollToToolbar(): void {
    if (typeof window === 'undefined') {
        return;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({top: 0, behavior: reduceMotion ? 'auto' : 'smooth'});
}
