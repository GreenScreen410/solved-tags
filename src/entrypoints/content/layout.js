export const CONTRIBUTION_LINK = 'a[href*="/p/"][href$="/contributions"]';

// The page title can be nested inside a sticky header. Locate the contribution
// stack from its two native selects, independent of the title and language.
export function findContributionLayout(main) {
  const only = main?.querySelector('select option[value="scoring"]')?.closest('[data-part="root"]');
  const sort = main?.querySelector('select option[value="recent"]')?.closest('[data-part="root"]');
  const controls = sort?.parentElement;
  const template = sort?.querySelector('button[data-part="trigger"]');
  if (!only || !template || only.parentElement !== controls) return;

  // The selects themselves are in a horizontal Stack. Start above it and
  // keep any intermediate wrappers (including the comment chip) together.
  const link = main.querySelector(CONTRIBUTION_LINK);
  for (let toolbar = controls; toolbar.parentElement !== main; toolbar = toolbar.parentElement) {
    const stack = toolbar.parentElement;
    if (link ? !stack.contains(link) : !stack.classList.contains('chakra-stack')) continue;
    // React still expects the server-rendered toolbar while the initial
    // placeholders are present. Wait for the list or the empty state.
    if (!link && stack.querySelector('.chakra-skeleton')) return;
    return { stack, toolbar, controls, sort, template };
  }
}
