<script lang="ts">
  import type { PageData } from "./$types";

  import BlogListing from "../../BlogListing.svelte";

  let { data }: { data: PageData } = $props();
</script>

<BlogListing {data} />
