/**
 * Defines a single flavor (theme) in the application.
 * Developers can register custom flavors that extend this interface.
 */
export interface FlavorDefinition {
	name: string /** Unique identifier for the flavor (also used as display name) */;
	description: string;
	iconSrc?: string;
	isDark: boolean;
	/** CSS custom properties for this flavor, including semantic tokens such as --loaf-info. */
	cssVariables: Record<string, string>;
}
