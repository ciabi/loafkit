export function flavorStyle(variables: Record<string, unknown>): string {
	return Object.entries(variables)
		.map(([name, value]) => name.startsWith('--') && typeof value === 'string' ? `${name}: ${value};` : '')
		.join('');
}
