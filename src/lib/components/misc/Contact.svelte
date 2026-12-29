<script>
	let { Icon, href, 'aria-label': ariaLabel = undefined, class: className = '', style = undefined } = $props();
</script>

<a class="contact loaf-button {className}" {style} {href} aria-label={ariaLabel} target="_blank">
	<Icon style=" flex-shrink: 0; font-size: 1.1rem" />
</a>

<style>
 .contact {
	display: flex;
	justify-content: center;
	align-items: center;
	vertical-align: center;
	flex-direction: row;
	padding: 0.6rem;
	border-radius: var(--loaf-control-radius);
	background-color: transparent;
	--loaf-button-hover-tint: var(--loaf-hover-overlay);
	--loaf-button-press-tint: var(--loaf-press-overlay);
	max-width: fit-content;
	box-shadow: var(--loaf-shadow-md);
	user-select: none;
	-webkit-user-select: none; /* Safari / iOS */
	-ms-user-select: none;
 }

 @media (pointer: coarse) {
	.contact {
		min-width: var(--loaf-touch-target);
		min-height: var(--loaf-touch-target);
	}
 }


</style>
