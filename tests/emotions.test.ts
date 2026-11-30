import { afterEach, expect, it } from 'vitest';
import { getEmotion, listEmotions, registerEmotion, registerEmotions, unregisterEmotion } from '../src/lib/state/emotion-registry.js';

const names = ['test happy', 'test focused'];

afterEach(() => names.forEach(unregisterEmotion));

it('registers, replaces, returns copies and unregisters emotion definitions', () => {
	const original = { name: names[0], src: '/happy.svg', alt: 'happy face' };
	registerEmotion(original);
	registerEmotions([{ name: names[1], src: '/focused.svg' }]);

	const returned = getEmotion(names[0])!;
	returned.alt = 'changed copy';
	expect(getEmotion(names[0])?.alt).toBe('happy face');
	expect(listEmotions().map(({ name }) => name)).toEqual(names);

	registerEmotion({ name: names[0], src: '/new-happy.svg' });
	expect(listEmotions()).toEqual([
		{ name: names[0], src: '/new-happy.svg' },
		{ name: names[1], src: '/focused.svg' }
	]);
	expect(unregisterEmotion(names[0])).toBe(true);
	expect(unregisterEmotion(names[0])).toBe(false);
	expect(getEmotion(names[0])).toBeUndefined();
});

it('rejects empty names and definitions without a source or component', () => {
	expect(() => registerEmotion({ name: ' ', src: '/face.svg' })).toThrow('Emotion name cannot be empty');
	expect(() => registerEmotion({ name: 'missing' } as never)).toThrow('needs a source or component');
});
