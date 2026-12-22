<script module>
  export { default as a } from "#components/Link.svelte";
  export { default as strong } from "#lib/mdsvex/Strong.svelte";
  export { default as table } from "#lib/mdsvex/Table.svelte";
</script>

<script>
  let { children } = $props();
</script>

{@render children()}
