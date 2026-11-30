<script lang="ts">
	import { tick } from 'svelte';
	import './examples.css';
	import Card from '../components/misc/Card.svelte';
	import Field from '../components/misc/field.svelte';
	import FieldLabel from '../components/misc/field-label.svelte';
	import FieldDescription from '../components/misc/field-description.svelte';
	import Input from '../components/inputs-and-buttons/Input.svelte';
	import Selector from '../components/inputs-and-buttons/Selector.svelte';
	import Switcher from '../components/inputs-and-buttons/Switcher.svelte';
	import Checklist from '../components/inputs-and-buttons/Checklist.svelte';
	import Toggle from '../components/inputs-and-buttons/Toggle.svelte';
	import Slider from '../components/inputs-and-buttons/Slider.svelte';
	import ColorPicker from '../components/inputs-and-buttons/ColorPicker.svelte';
	import Tags from '$components/misc/Tags.svelte';
	import Link from '$components/misc/Link.svelte';
	let { compact = false } = $props<{ compact?: boolean }>();
	const id = $props.id();
	let name = $state('watch party');
	let email = $state('mina@example.com');
	let link = $state('');
	let guestCount = $state<number | undefined>(8);
	let date = $state('');
	let time = $state('');
	let description = $state('bring something to watch');
	let eventType = $state('at home');
	let visibility = $state('unlisted');
	let joinCode = $state('');
	let activities = $state([]);
	let reminders = $state(true);
	let volume = $state(30);
	let color = $state('#4273FA');
	let errors = $state<Record<string, string>>({});
	let status = $state('');
	const draft = $derived({
		name: name.trim() || 'your next event',
		email,
		link,
		guestCount,
		date,
		time,
		description,
		eventType,
		visibility,
		activities: [...activities],
		reminders,
		volume,
		color
	});
	let events = $state<(typeof draft)[]>([]);
	const messages: Record<string, string> = {
		name: 'give your event a name.',
		email: 'add a valid organizer email.',
		link: 'use a full link, like https://example.com/room.',
		guestCount: 'choose a whole number from 1 to 100.',
		date: 'pick a date for your event.',
		time: 'pick a time for your event.',
		joinCode: 'use at least 6 characters for the join code.'
	};

	async function createEvent(event: SubmitEvent) {
		event.preventDefault();
		const form = event.currentTarget as HTMLFormElement;
		const invalid = [
			...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')
		].filter(
			(input) =>
				input.name in messages &&
				(!input.validity.valid ||
					(input.required && !input.value.trim()) ||
					(input.name === 'joinCode' && input.value.length < 6))
		);
		errors = Object.fromEntries(
			invalid.map((input) => [input.name, messages[input.name] ?? 'check this value.'])
		);
		if (invalid.length) {
			status = 'a few things need fixing before you add this event.';
			await tick();
			invalid[0].focus();
			return;
		}
		events = [...events, { ...draft, activities: [...activities] }];
		status = `added ${draft.name} here. it stays until you leave this example.`;
	}
</script>

{#snippet error(field: string)}
	{#if errors[field]}
		<FieldDescription id={`${id}-${field}-error`} class="field__error"
			>{errors[field]}</FieldDescription
		>
	{/if}
{/snippet}

{#snippet eventCard(event: typeof draft)}
	<Card variant="elevated">
		<article class="event__card" style={`border-color: ${event.color}`}>
			<Tags tags={[{ name: event.eventType }, {name: event.visibility}]} />
			<h3>{event.name}</h3>
			<p>{event.date || ''} {event.time || ''}</p>
			<p>{event.description}</p>
			{#if event.link}<Link href={event.link}>{event.link}</Link>{/if}
			<p class="workflow__meta">
				{event.guestCount} guests - {event.email}
			</p>
			{#if event.activities.length}<Tags tags = {activities.map(name => ({name}))} />{/if}
			<p class="loaf-subtext">
				{event.reminders ? 'reminders on' : 'reminders off'} 
			</p>
		</article>
	</Card>
{/snippet}

<section class="workflow event" class:event--compact={compact} aria-label="plan an event">
	<h2>plan a event</h2>
	<div class="event__layout">
		<form novalidate onsubmit={createEvent} class="event__form">
			<section class="event__section" aria-label="basics">
				{#if !compact || compact}<h3>basics</h3>{/if}
				<Field>
					<FieldLabel htmlFor={`${id}-name`}>event name</FieldLabel>
					<Input
						id={`${id}-name`}
						name="name"
						bind:value={name}
						required
						maxLength={80}
						aria-invalid={errors.name ? 'true' : undefined}
						aria-describedby={errors.name ? `${id}-name-error` : undefined}
					/>
					{@render error('name')}
				</Field>
				{#if !compact || compact}
					<Field>
						<FieldLabel htmlFor={`${id}-email`}>organizer email</FieldLabel>
						<Input
						id={`${id}-email`}
							name="email"
							type="email"
							autocomplete="email"
							bind:value={email}
							required
							aria-invalid={errors.email ? 'true' : undefined}
							aria-describedby={errors.email ? `${id}-email-error` : undefined}
						/>
						{@render error('email')}
					</Field>
					<Field>
						<FieldLabel htmlFor={`${id}-description`}>what's happening?</FieldLabel>
						<Input
							id={`${id}-description`}
							name="description"
							multiline
							bind:value={description}
							maxLength={500}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor={`${id}-type`}>event type</FieldLabel>
						<Selector
							id={`${id}-type`}
							aria-label="event type"
							bind:selected={eventType}
							options={['at home', 'out and about', 'online'].map((value) => ({
								value,
								label: value
							}))}
						/>
					</Field>
				{/if}
			</section>
			<section class="event__section" aria-label="when and where">
				{#if !compact || compact}<h3>when / where</h3>{/if}
				<div class="event__row">
					<Field>
						<FieldLabel htmlFor={`${id}-date`}>date</FieldLabel>
						<Input
							id={`${id}-date`}
							name="date"
							type="date"
							bind:value={date}
							required
							aria-invalid={errors.date ? 'true' : undefined}
							aria-describedby={errors.date ? `${id}-date-error` : undefined}
						/>
						{@render error('date')}
					</Field>
					{#if !compact || compact}<Field>
							<FieldLabel htmlFor={`${id}-time`}>time</FieldLabel>
							<Input
								id={`${id}-time`}
								name="time"
								type="time"
								bind:value={time}
								required
								aria-invalid={errors.time ? 'true' : undefined}
								aria-describedby={errors.time ? `${id}-time-error` : undefined}
							/>
							{@render error('time')}
						</Field>{/if}
				</div>
				{#if !compact}
					<Field>
						<FieldLabel htmlFor={`${id}-link`}>event link</FieldLabel>
						<Input
							id={`${id}-link`}
							name="link"
							type="url"
							bind:value={link}
							placeholder="https://example.com/room"
							aria-invalid={errors.link ? 'true' : undefined}
							aria-describedby={`${id}-link-hint${errors.link ? ` ${id}-link-error` : ''}`}
						/>
						<FieldDescription id={`${id}-link-hint`}
							>a map pin or call link, if you need one.</FieldDescription
						>
						{@render error('link')}
					</Field>				{/if}

					<Field>
						<FieldLabel htmlFor={`${id}-guests`}>guest count</FieldLabel>
						<Slider
							id={`${id}-guests`}
							name="guestCount"
							min={1}
							max={100}
							step={1}
							bind:value={guestCount}
							showInput
							aria-label="guest"
							aria-invalid={errors.guestCount ? 'true' : undefined}
							aria-describedby={errors.guestCount ? `${id}-guestCount-error` : undefined}
						/>
						{@render error('guestCount')}
					</Field>
			</section>
			{#if !compact}
				<section class="event__section" aria-label="make it yours">
					<h3>make it yours</h3>
					<Checklist
						legend="activities"
						bind:value={activities}
						items={['music', 'food', 'games'].map((label) => ({
							id: label,
							label
						}))}
					/>
					
					<Field>
						<FieldLabel htmlFor={`${id}-color`}>event color</FieldLabel>
						<ColorPicker id={`${id}-color`} bind:value={color} aria-label="event color" />
					</Field>
				</section>			{/if}

				<section class="event__section" aria-label="sharing">
					<h3>sharing</h3>
					<Field>
						<FieldLabel id={`${id}-visibility`}>visibility</FieldLabel>
						<Switcher aria-labelledby={`${id}-visibility`} fullWidth>
							{#each ['public', 'unlisted', 'private'] as option (option)}
								<button
									type="button"
									class:loaf-active={visibility === option}
									aria-pressed={visibility === option}
									onclick={() => {
										visibility = option;
										delete errors.joinCode;
									}}>{option}</button
								>
							{/each}
						</Switcher>
					</Field>
					{#if visibility === 'private'}
						<Field>
							<FieldLabel htmlFor={`${id}-code`}>join code</FieldLabel>
							<Input
								id={`${id}-code`}
								name="joinCode"
								autocomplete="new-password"
								bind:value={joinCode}
								required
								minLength={6}
								aria-invalid={errors.joinCode ? 'true' : undefined}
								aria-describedby={`${id}-code-hint${errors.joinCode ? ` ${id}-joinCode-error` : ''}`}
							/>
							<FieldDescription id={`${id}-code-hint`}
								>at least 6 characters. share it with your guests separately.</FieldDescription
							>
							{@render error('joinCode')}
						</Field>
					{/if}
					<Toggle
						label="send reminders"
						checked={reminders}
						onclick={() => { reminders = !reminders; }}
						fullWidth
					/>
				</section>
			<div class="workflow__actions">
				<button type="submit" class="loaf-primary">add event</button>
			</div>
			<p class="workflow__meta" role="status">
				{status || 'just an example. nothing is sent or published.'}
			</p>
		</form>
		<aside class="event__preview" aria-label="live event preview">
			<h3>preview</h3>
			{@render eventCard(draft)}
		</aside>
	</div>
	{#if events.length}
		<section class="event__events" aria-label="events added here">
			<h3>events</h3>
			{#each events as event (event)}{@render eventCard(event)}{/each}
		</section>
	{/if}
</section>

<style>
	.event {
		container-type: inline-size;
		min-width: 0;
	}
	.event__layout {
		display: grid;
		gap: 1.5rem;
		grid-template-columns: minmax(0, 1fr);
	}
	.event__form,
	.event__section,
	.event__preview,
	.event__events {
		display: grid;
		gap: 1rem;
		min-width: 0;
		align-content: start;
	}
	.event__section + .event__section {
		border-top: 1px solid var(--loaf-border-color);
		padding-top: 1rem;
	}
	.event__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
		gap: 1rem;
	}
	.event__row > :global(*),
	.event__section :global(.field),
	.event__section :global(.switcher-parent) {
		min-width: 0;
	}
	.event__card {
		display: grid;
		padding-top: 0.75rem;
		gap: 0.15rem;
		border-top: 0.375rem solid;
		overflow-wrap: anywhere;
	}
	.event__card p {
		margin: 0;
		white-space: pre-line;
	}
	
	.event__events {
		margin-top: 1rem;
	}
	@container (min-width: 48rem) {
		.event:not(.event--compact) .event__layout {
			grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
		}
	}
</style>
