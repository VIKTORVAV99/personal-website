<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { page, navigating } from "$app/state";
  import Menu from "@lucide/svelte/icons/menu";
  import { type Snippet } from "svelte";

  import "../app.css";
  import { cubicOut } from "svelte/easing";
  import { fade } from "svelte/transition";

  import Footer from "#components/Footer.svelte";
  import Highlight from "#components/Highlight.svelte";
  import appleTouchIcon from "#lib/assets/apple-touch-icon.png";
  import iconSVG from "#lib/assets/favicon.svg";
  import icon48 from "#lib/assets/icon-48x48.png";
  import icon96 from "#lib/assets/icon-96x96.png";
  import { SITE_AUTHOR, SITE_URL } from "#lib/config.ts";
  import { motion } from "#lib/motion.ts";
  import { SITE_PAGES } from "#lib/pages.ts";

  const links = SITE_PAGES.map((page) => ({
    href: page.path || "/",
    label: page.title,
    name: page.path.replace(/^\//, ""),
  }));

  let open = $state(false);
  let mobileMenu = $state<HTMLDetailsElement>();

  let { children }: { children: Snippet } = $props();

  afterNavigate(() => {
    open = false;
  });

  // For clicks and focus that land outside the menu and its button.
  const closeMenuFromOutside = (event: Event) => {
    if (open && mobileMenu && !mobileMenu.contains(event.target as Node)) open = false;
  };

  // Global navigation progress bar. The delay tells a real wait (an SSR route
  // load) from an instant navigation, so prerendered pages don't flash it.
  let showProgress = $state(false);

  $effect(() => {
    if (!navigating.to) {
      showProgress = false;
      return;
    }
    const timer = setTimeout(() => (showProgress = true), 200);
    return () => clearTimeout(timer);
  });

  // Indeterminate creep toward ~90% (no built-in fits a horizontal-only scale).
  // The `fade` out reverts to the scaleX(1) base, so completion snaps to full.
  const creep = (_node: Element, { duration = 8000 } = {}) =>
    motion({ duration, easing: cubicOut, css: (t: number) => `transform: scaleX(${0.9 * t})` });

  // The home link only matches exactly; section links also match their subpages
  // (e.g. /blog/some-post keeps Blog marked active).
  const isActive = (href: string) =>
    href === "/"
      ? page.url.pathname === "/"
      : page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
</script>

<svelte:window
  onkeydown={(event) => {
    if (open && event.key === "Escape") open = false;
  }}
  onclick={closeMenuFromOutside}
  onfocusin={closeMenuFromOutside}
/>

{#snippet navbarLinks()}
  {#each links as link}
    <a
      href={link.href}
      class="min-w-20 rounded-full text-lg font-medium whitespace-nowrap underline-offset-4 max-md:px-4 max-md:py-2 md:text-center"
      aria-label={link.label}
      aria-current={isActive(link.href) ? "page" : undefined}
    >
      {#if isActive(link.href)}
        <span class="inline-block">&nbsp;</span>>
      {:else}
        cd
      {/if}
      <Highlight>~</Highlight>/{link.name}
    </a>
  {/each}
{/snippet}

<svelte:head>
  <link rel="icon" href={iconSVG} type="image/svg+xml" sizes="any" />
  <link rel="icon" href={icon48} type="image/png" sizes="48x48" />
  <link rel="icon" href={icon96} type="image/png" sizes="96x96" />
  <link rel="apple-touch-icon" href={appleTouchIcon} />
  <link
    rel="alternate"
    type="application/rss+xml"
    title={SITE_AUTHOR}
    href={`${SITE_URL}/rss.xml`}
  />
</svelte:head>

{#if showProgress}
  <div
    class="nav-progress"
    aria-hidden="true"
    in:creep
    out:fade={motion({ duration: 300, easing: cubicOut })}
  ></div>
{/if}

<!-- #region Header -->
<a
  href="#main-content"
  class="glass-surface sr-only rounded-full font-mono text-sm focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus-visible:-outline-offset-4"
>
  Skip to content
</a>
<!-- Padding instead of margin: w-full plus horizontal margins would
       overflow the viewport on browsers with classic scrollbars -->
<header class="sticky top-0 z-10 w-full p-4">
  <!-- Desktop nav -->
  <nav
    aria-label="Main"
    class="page-width glass-surface hidden items-center justify-evenly gap-4 rounded-full px-4 py-4 font-mono md:flex lg:gap-8 lg:px-8"
  >
    {@render navbarLinks()}
  </nav>
  <!-- Mobile nav -->
  <details class="relative md:hidden" bind:open bind:this={mobileMenu}>
    <summary
      aria-label="Navigation menu"
      class="glass-surface text-surface-50 w-fit cursor-pointer list-none rounded-full p-3 focus-visible:-outline-offset-4"
    >
      <Menu size={24} />
    </summary>
    <nav
      aria-label="Main"
      class="glass-surface absolute top-full z-50 mt-2 flex flex-col justify-start gap-1 rounded-2xl px-4 py-4 font-mono"
    >
      {@render navbarLinks()}
    </nav>
  </details>
</header>
<!-- #endregion -->
<!-- #region Main -->
<main id="main-content" tabindex="-1" class="page-gutters flex flex-1 flex-col outline-none">
  {@render children()}
</main>
<!-- #endregion -->
<Footer />

<style>
  .nav-progress {
    position: fixed;
    inset: 0 0 auto 0;
    height: 2px;
    background: var(--color-accent);
    transform-origin: left;
    z-index: 50;
  }
</style>
