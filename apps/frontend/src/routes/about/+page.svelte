<script lang="ts">
  import Link from "#components/Link.svelte";
  import ProfileCard from "#components/ProfileCard.svelte";
  import TitleText from "#components/TitleText.svelte";
  import { SITE_AUTHOR, SITE_URL } from "#lib/config.ts";
  import { pageTitle } from "#lib/helpers/pageTitle.ts";
  import SEO from "#lib/seo/components/SEO.svelte";

  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<SEO
  title={pageTitle("About")}
  description={`About ${SITE_AUTHOR}, Software Engineer based in Malmö, Sweden, working at Electricity Maps.`}
  canonicalURL={`${SITE_URL}/about`}
  structuredData={data.structuredData}
/>

<div class="page-container">
  <TitleText path="about" heading="About" subtitle="Get to know me" />

  <ProfileCard />

  <section class="flex w-full flex-col gap-8">
    <section class="flex flex-col gap-4">
      <h2>Personal</h2>
      <p class="text-surface-300 text-base">
        I'm a Software Engineer by day and hobby coder and home automator by night. I enjoy building
        things that are useful both on a personal level but also for others, either professionally
        or as contributions to open source. When I'm not coding you can find me watching Sci-Fi and
        Formula 1, going on walks or just reading a nice Sci-Fi book. Yes I do love Sci-Fi.
      </p>
    </section>
    <section class="flex flex-col gap-4">
      <h2>Professional</h2>
      <p class="text-surface-300 text-base">
        I work as a full-stack Software Engineer at <Link href="https://www.electricitymaps.com">
          Electricity Maps
        </Link> and work on everything from our data ingestion, <Link
          href="/blog/dataflow-arm-axion-c4a"
        >
          processing pipelines
        </Link> and optimizing our frontend application (optimizations I do for fun). I have a passion
        for optimization, performance and automating things as much as possible. I prefer to do this in
        a way that is maintainable and lowers our technical debt, processing needs and data usage so it
        has as low impact on the environment as possible. Plus making things faster is just fun and provides
        a better user experience for our users, both internal and external. I have worked mostly with
        TypeScript and Python but am quick at adapting new languages and frameworks!
      </p>
    </section>
  </section>
</div>
