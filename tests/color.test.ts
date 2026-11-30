import { expect, it } from 'vitest';
import {
	colorChannels,
	colorFromChannels,
	parseHexColor,
	rgbToCmyk,
	rgbToHsl,
	rgbToLab,
	rgbToHsb,
	rgbToHex
} from '../src/lib/components/inputs-and-buttons/color';

it('parses and normalizes six-digit sRGB hex colors', () => {
	expect(parseHexColor(' #7654cd ')).toEqual({ r: 118, g: 84, b: 205 });
	expect(rgbToHex({ r: 118, g: 84, b: 205 })).toBe('#7654CD');
	expect(parseHexColor('#7654')).toBeNull();
	expect(parseHexColor('#7654CD80')).toBeNull();
});

it('converts sRGB channels to HSB, HSL and CMYK', () => {
	const purple = { r: 118, g: 84, b: 205 };
	expect(rgbToHsb(purple)).toEqual([256.9, 59, 80.4]);
	expect(rgbToHsl(purple)).toEqual([256.9, 54.8, 56.7]);
	expect(rgbToCmyk(purple)).toEqual([42.4, 59, 0, 19.6]);
	for (const format of ['hsb', 'hsl', 'cmyk', 'lab'] as const) {
		const channels = colorChannels(format, purple).map(({ value }) => value);
		const roundTrip = colorFromChannels(format, channels)!;
		expect(rgbToHex(roundTrip)).toBe('#7654CD');
	}
});

it('uses D50 CIELAB coordinates and converts edited channels back to sRGB', () => {
	const lab = rgbToLab({ r: 118, g: 84, b: 205 });
	expect(lab[0]).toBeCloseTo(44.36, 1);
	expect(lab[1]).toBeCloseTo(36.05, 1);
	expect(lab[2]).toBeCloseTo(-58.99, 1);
	const edited = colorFromChannels('lab', [lab[0], lab[1] + 1, lab[2]])!;
	expect(edited).not.toEqual({ r: 118, g: 84, b: 205 });
});
