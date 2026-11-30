export type ColorFormat = 'hex' | 'hsb' | 'hsl' | 'rgb' | 'cmyk' | 'lab';

export interface RGBColor {
	r: number;
	g: number;
	b: number;
}

export interface ColorChannel {
	label: string;
	min: number;
	max: number;
	step: number;
	value: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number, places = 1) => Number(value.toFixed(places));

export function parseHexColor(value: string): RGBColor | null {
	const hex = value.trim().replace(/^#/, '');
	if (!/^[\da-f]{6}$/i.test(hex)) return null;
	return {
		r: Number.parseInt(hex.slice(0, 2), 16),
		g: Number.parseInt(hex.slice(2, 4), 16),
		b: Number.parseInt(hex.slice(4, 6), 16)
	};
}

export function rgbToHex({ r, g, b }: RGBColor): string {
	return `#${[r, g, b]
		.map((channel) => Math.round(clamp(channel, 0, 255)).toString(16).padStart(2, '0'))
		.join('')}`.toUpperCase();
}

export function rgbToHsb({ r, g, b }: RGBColor): [number, number, number] {
	const red = r / 255;
	const green = g / 255;
	const blue = b / 255;
	const max = Math.max(red, green, blue);
	const min = Math.min(red, green, blue);
	const delta = max - min;
	let hue = 0;
	if (delta) {
		if (max === red) hue = ((green - blue) / delta) % 6;
		else if (max === green) hue = (blue - red) / delta + 2;
		else hue = (red - green) / delta + 4;
		hue *= 60;
		if (hue < 0) hue += 360;
	}
	return [round(hue), round(max === 0 ? 0 : (delta / max) * 100), round(max * 100)];
}

export function hsbToRgb(hue: number, saturation: number, brightness: number): RGBColor {
	const h = ((hue % 360) + 360) % 360;
	const s = clamp(saturation, 0, 100) / 100;
	const v = clamp(brightness, 0, 100) / 100;
	const chroma = v * s;
	const section = h / 60;
	const x = chroma * (1 - Math.abs((section % 2) - 1));
	const [red, green, blue] =
		section < 1
			? [chroma, x, 0]
			: section < 2
				? [x, chroma, 0]
				: section < 3
					? [0, chroma, x]
					: section < 4
						? [0, x, chroma]
						: section < 5
							? [x, 0, chroma]
							: [chroma, 0, x];
	const match = v - chroma;
	return { r: (red + match) * 255, g: (green + match) * 255, b: (blue + match) * 255 };
}

export function rgbToHsl({ r, g, b }: RGBColor): [number, number, number] {
	const red = r / 255;
	const green = g / 255;
	const blue = b / 255;
	const max = Math.max(red, green, blue);
	const min = Math.min(red, green, blue);
	const delta = max - min;
	const lightness = (max + min) / 2;
	let hue = 0;
	let saturation = 0;
	if (delta) {
		saturation = delta / (1 - Math.abs(2 * lightness - 1));
		if (max === red) hue = ((green - blue) / delta) % 6;
		else if (max === green) hue = (blue - red) / delta + 2;
		else hue = (red - green) / delta + 4;
		hue *= 60;
		if (hue < 0) hue += 360;
	}
	return [round(hue), round(saturation * 100), round(lightness * 100)];
}

export function hslToRgb(hue: number, saturation: number, lightness: number): RGBColor {
	const h = ((hue % 360) + 360) % 360;
	const s = clamp(saturation, 0, 100) / 100;
	const l = clamp(lightness, 0, 100) / 100;
	const chroma = (1 - Math.abs(2 * l - 1)) * s;
	const section = h / 60;
	const x = chroma * (1 - Math.abs((section % 2) - 1));
	const [red, green, blue] =
		section < 1
			? [chroma, x, 0]
			: section < 2
				? [x, chroma, 0]
				: section < 3
					? [0, chroma, x]
					: section < 4
						? [0, x, chroma]
						: section < 5
							? [x, 0, chroma]
							: [chroma, 0, x];
	const match = l - chroma / 2;
	return { r: (red + match) * 255, g: (green + match) * 255, b: (blue + match) * 255 };
}

export function rgbToCmyk({ r, g, b }: RGBColor): [number, number, number, number] {
	const red = r / 255;
	const green = g / 255;
	const blue = b / 255;
	const black = 1 - Math.max(red, green, blue);
	if (black === 1) return [0, 0, 0, 100];
	const scale = 1 - black;
	return [round(((1 - red - black) / scale) * 100), round(((1 - green - black) / scale) * 100), round(((1 - blue - black) / scale) * 100), round(black * 100)];
}

export function cmykToRgb(cyan: number, magenta: number, yellow: number, black: number): RGBColor {
	const c = clamp(cyan, 0, 100) / 100;
	const m = clamp(magenta, 0, 100) / 100;
	const y = clamp(yellow, 0, 100) / 100;
	const k = clamp(black, 0, 100) / 100;
	return { r: 255 * (1 - c) * (1 - k), g: 255 * (1 - m) * (1 - k), b: 255 * (1 - y) * (1 - k) };
}

const D50 = [0.3457 / 0.3585, 1, (1 - 0.3457 - 0.3585) / 0.3585];

function linearize(value: number): number {
	const channel = value / 255;
	return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function gammaEncode(value: number): number {
	const channel = value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
	return clamp(channel, 0, 1) * 255;
}

function multiply(matrix: number[][], vector: number[]): number[] {
	return matrix.map((row) => row.reduce((sum, value, index) => sum + value * vector[index], 0));
}

export function rgbToLab({ r, g, b }: RGBColor): [number, number, number] {
	const linearRgb = [linearize(r), linearize(g), linearize(b)];
	const xyzD65 = multiply(
		[
			[0.41239079926595934, 0.35758433938387796, 0.1804807884018343],
			[0.21263900587151027, 0.7151686787677559, 0.07219231536073371],
			[0.01933081871559185, 0.11919477979462598, 0.9505321522496607]
		],
		linearRgb
	);
	const xyzD50 = multiply(
		[
			[1.0479297925449969, 0.022946870601609652, -0.05019226628920524],
			[0.02962780877005599, 0.9904344267538799, -0.017073799063418826],
			[-0.009243040646204504, 0.015055191490298152, 0.7518742814281371]
		],
		xyzD65
	);
	const epsilon = 216 / 24389;
	const kappa = 24389 / 27;
	const f = xyzD50.map((value, index) => {
		const relative = value / D50[index];
		return relative > epsilon ? Math.cbrt(relative) : (kappa * relative + 16) / 116;
	});
	return [round(116 * f[1] - 16), round(500 * (f[0] - f[1])), round(200 * (f[1] - f[2]))];
}

export function labToRgb(lightness: number, a: number, b: number): RGBColor {
	const epsilon = 216 / 24389;
	const kappa = 24389 / 27;
	const fy = (lightness + 16) / 116;
	const fx = fy + a / 500;
	const fz = fy - b / 200;
	const inverse = (value: number) => (value ** 3 > epsilon ? value ** 3 : (116 * value - 16) / kappa);
	const xyzD50 = [inverse(fx) * D50[0], inverse(fy) * D50[1], inverse(fz) * D50[2]];
	const xyzD65 = multiply(
		[
			[0.955473421488075, -0.02309845494876471, 0.06325924320057072],
			[-0.0283697093338637, 1.0099953980813041, 0.021041441191917323],
			[0.012314014864481998, -0.020507649298898964, 1.330365926242124]
		],
		xyzD50
	);
	const linearRgb = multiply(
		[
			[12831 / 3959, -329 / 214, -1974 / 3959],
			[-851781 / 878810, 1648619 / 878810, 36519 / 878810],
			[705 / 12673, -2585 / 12673, 705 / 667]
		],
		xyzD65
	);
	return { r: gammaEncode(linearRgb[0]), g: gammaEncode(linearRgb[1]), b: gammaEncode(linearRgb[2]) };
}

export function colorChannels(format: Exclude<ColorFormat, 'hex'>, color: RGBColor): ColorChannel[] {
	const values =
		format === 'hsb' ? rgbToHsb(color)
			: format === 'hsl' ? rgbToHsl(color)
				: format === 'rgb' ? [color.r, color.g, color.b]
					: format === 'cmyk' ? rgbToCmyk(color)
						: rgbToLab(color);
	const config = {
		hsb: [['hue', 0, 360, 1], ['saturation', 0, 100, 1], ['brightness', 0, 100, 1]],
		hsl: [['hue', 0, 360, 1], ['saturation', 0, 100, 1], ['lightness', 0, 100, 1]],
		rgb: [['red', 0, 255, 1], ['green', 0, 255, 1], ['blue', 0, 255, 1]],
		cmyk: [['cyan', 0, 100, 1], ['magenta', 0, 100, 1], ['yellow', 0, 100, 1], ['black', 0, 100, 1]],
		lab: [['lightness', 0, 100, 0.1], ['a', -128, 127, 0.1], ['b', -128, 127, 0.1]]
	}[format] as Array<[string, number, number, number]>;
	return config.map(([label, min, max, step], index) => ({ label, min, max, step, value: values[index] }));
}

export function colorFromChannels(format: Exclude<ColorFormat, 'hex'>, values: number[]): RGBColor | null {
	const count = format === 'cmyk' ? 4 : 3;
	if (values.length !== count || values.some((value) => !Number.isFinite(value))) return null;
	const channels = colorChannels(format, { r: 0, g: 0, b: 0 });
	if (values.some((value, index) => value < channels[index].min || value > channels[index].max)) return null;
	if (format === 'hsb') return hsbToRgb(values[0], values[1], values[2]);
	if (format === 'hsl') return hslToRgb(values[0], values[1], values[2]);
	if (format === 'rgb') return { r: values[0], g: values[1], b: values[2] };
	if (format === 'cmyk') return cmykToRgb(values[0], values[1], values[2], values[3]);
	return labToRgb(values[0], values[1], values[2]);
}
