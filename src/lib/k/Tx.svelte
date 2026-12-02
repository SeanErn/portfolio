<script lang="ts">
	/** Renders copy text, turning each [CHECK] marker into a small highlighted tag. */
	let { s }: { s: string } = $props();
	const parts = $derived(s.split(' [CHECK]'));
</script>

{#each parts as part, i (i)}{part}{#if i < parts.length - 1}<mark class="check" title="Still to confirm"
			>check</mark
		>{/if}{/each}
