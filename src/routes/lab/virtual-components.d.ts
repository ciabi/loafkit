declare module 'virtual:loaf-lab-components' {
	const components: Record<string, Record<string, import('./catalog.js').PropSchema>>;
	export default components;
}
