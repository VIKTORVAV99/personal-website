<script lang="ts">
  import type { StructuredDataSchema } from "structured-data-generators";

  import { page } from "$app/state";
  import { toJsonLd } from "structured-data-generators";

  import {
    FALLBACK_HERO_IMAGE,
    FALLBACK_HERO_IMAGE_HEIGHT,
    FALLBACK_HERO_IMAGE_WIDTH,
    SITE_URL,
    AUTHOR_FAMILY_NAME,
    AUTHOR_GIVEN_NAME,
    SITE_AUTHOR,
    TWITTER_HANDLE,
  } from "#lib/config.ts";

  import type { Robots } from "..";

  import { ROBOTS } from "..";

  let {
    title,
    socialTitle = title,
    description,
    canonicalURL,
    prevURL,
    nextURL,
    structuredData,
    robots = ROBOTS.default,
    image = FALLBACK_HERO_IMAGE,
    imageWidth,
    imageHeight,
    imageAlt = `Hero banner for ${SITE_AUTHOR}'s personal website`,
    imageType,
    type = "website",
    publishedTime,
    modifiedTime,
    tags,
  }: {
    title: string;
    /** og:title and twitter:title; defaults to the `<title>`. */
    socialTitle?: string;
    description: string;
    canonicalURL?: string;
    prevURL?: string;
    nextURL?: string;
    structuredData?: StructuredDataSchema | StructuredDataSchema[];
    robots?: Robots;
    image?: string;
    imageWidth?: number;
    imageHeight?: number;
    imageAlt?: string;
    /** MIME type of `image`; sniffed from its extension when omitted. */
    imageType?: string;
    type?: "website" | "article" | "profile" | string;
    /** ISO 8601 date; emitted as article:published_time when type is "article" */
    publishedTime?: string;
    /** ISO 8601 date; emitted as article:modified_time when type is "article" */
    modifiedTime?: string;
    /** Emitted as article:tag when type is "article" */
    tags?: string[];
  } = $props();

  // Default to the current path (no trailing slash); noindex pages get no canonical.
  const resolvedCanonicalURL = $derived(
    canonicalURL ??
      (robots.startsWith("noindex") ? undefined : SITE_URL + page.url.pathname.replace(/\/$/, "")),
  );

  const IMAGE_TYPES: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
  };

  const resolvedImageType = $derived.by(() => {
    if (imageType) return imageType;
    const extension = image?.split("?")[0].split(".").at(-1)?.toLowerCase();
    return extension ? IMAGE_TYPES[extension] : undefined;
  });

  // Dimensions describe the fallback banner only; a custom image without explicit
  // dims gets no og:image:width/height.
  const isFallbackImage = $derived(image === FALLBACK_HERO_IMAGE);
  const resolvedImageWidth = $derived(
    imageWidth ?? (isFallbackImage ? FALLBACK_HERO_IMAGE_WIDTH : undefined),
  );
  const resolvedImageHeight = $derived(
    imageHeight ?? (isFallbackImage ? FALLBACK_HERO_IMAGE_HEIGHT : undefined),
  );
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />

  {#if resolvedCanonicalURL}
    <link rel="canonical" href={resolvedCanonicalURL} />
    <meta property="og:url" content={resolvedCanonicalURL} />
  {/if}
  {#if prevURL}<link rel="prev" href={prevURL} />{/if}
  {#if nextURL}<link rel="next" href={nextURL} />{/if}

  {#if structuredData}
    {@html `<script type="application/ld+json">${toJsonLd(structuredData)}<` + `/script>`}
  {/if}

  <meta property="og:site_name" content={SITE_AUTHOR} />
  <meta property="og:locale" content="en_US" />
  <meta property="og:type" content={type} />
  <meta property="og:title" content={socialTitle} />
  <meta property="og:description" content={description} />

  {#if type === "article"}
    <meta property="article:author" content={`${SITE_URL}/#person`} />
    {#if publishedTime}<meta property="article:published_time" content={publishedTime} />{/if}
    {#if modifiedTime}<meta property="article:modified_time" content={modifiedTime} />{/if}
    {#each tags ?? [] as tag}
      <meta property="article:tag" content={tag} />
    {/each}
  {:else if type === "profile"}
    <meta property="profile:first_name" content={AUTHOR_GIVEN_NAME} />
    <meta property="profile:last_name" content={AUTHOR_FAMILY_NAME} />
  {/if}

  {#if image}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content={image} />
    <meta name="twitter:image:alt" content={imageAlt} />
    <meta property="og:image" content={image} />
    {#if resolvedImageType}<meta property="og:image:type" content={resolvedImageType} />{/if}
    {#if resolvedImageWidth}
      <meta property="og:image:width" content={String(resolvedImageWidth)} />
    {/if}
    {#if resolvedImageHeight}
      <meta property="og:image:height" content={String(resolvedImageHeight)} />
    {/if}
    <meta property="og:image:alt" content={imageAlt} />
  {:else}
    <meta name="twitter:card" content="summary" />
  {/if}

  <meta name="twitter:title" content={socialTitle} />
  <meta name="twitter:site" content={TWITTER_HANDLE} />
  <meta name="twitter:creator" content={TWITTER_HANDLE} />
  <meta name="twitter:description" content={description} />

  <meta name="robots" content={robots} />
</svelte:head>
