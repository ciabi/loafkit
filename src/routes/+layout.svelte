<script lang="ts">
	import '$lib/styles/app.css';
	import '$lib/site/shell/markdown-headings.css';
  import '$lib/site/shell/site-motion.css'
	import Basket from '$components/layout/Basket.svelte';
	import Loaf from '$components/layout/Loaf.svelte';
	import Navbar from '$components/nav/Navbar.svelte';
	import NavbarLogo from '$components/nav/NavbarLogo.svelte';
	import type { Snippet } from 'svelte';
	let { children }: { children: Snippet } = $props();
	import NavTab from '$components/nav/NavTab.svelte';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import HomeIcon from '@iconify-svelte/hugeicons/home-01';
	import DocsIcon from '@iconify-svelte/hugeicons/book-open-01';
	import PaletteIcon from '@iconify-svelte/hugeicons/paint-board';
	import GalleryIcon from '@iconify-svelte/hugeicons/grid-view';
	import LabIcon from '@iconify-svelte/hugeicons/flask-conical';
	import UpdatesIcon from '@iconify-svelte/hugeicons/news-01';

	import Flavor from '$components/layout/Flavor.svelte';
	import FlavorPicker from '$components/nav/FlavorPicker.svelte';
	import SiteFlavorIcon from '$lib/site/shell/SiteFlavorIcon.svelte';
	import { registerFlavors } from '$lib/state/flavor-registry';
	import { registerEmotions } from '$lib/state/emotion-registry';
	import { initializeFlavors } from '$lib/state/flavors';
	import { onMount } from 'svelte';
	let showNavbar = $state(true);

	// The navbar fill follows the selected flavor, and some flavors pair a dark fill
	// with light metadata, so the logo is picked from the fill's actual luminance.
	const logoOnLight = '/logo/logo-black-outline.png';
	const logoOnDark = '/logo/logo-white-outline.png';
	let navbarLogoSrc = $state(logoOnLight);

	function updateNavbarLogo() {
		const navbar = document.querySelector<HTMLElement>('.site-navbar');
		if (!navbar) return;
		const channels = getComputedStyle(navbar).backgroundColor.match(
			/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/
		);
		if (!channels) return; // fill in an unrecognized format; keep the current logo
		const toLinear = (value: string) => {
			const channel = Number(value) / 255;
			return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
		};
		const luminance =
			0.2126 * toLinear(channels[1]) + 0.7152 * toLinear(channels[2]) + 0.0722 * toLinear(channels[3]);
		// 0.18 is where the black and white outlines have equal contrast on the fill.
		navbarLogoSrc = luminance > 0.18 ? logoOnLight : logoOnDark;
	}

	$effect(() => {
		// the gallery can hide the navbar; re-check when it comes back
		if (showNavbar) updateNavbarLogo();
	});

	onMount(() => {
		updateNavbarLogo();
		// flavors rewrite documentElement's inline variables and data attributes
		const observer = new MutationObserver(updateNavbarLogo);
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['style', 'data-flavor', 'data-flavor-type']
		});
		return () => observer.disconnect();
	});

	afterNavigate(({ from, to, type }) => {
		if (type === 'enter') return;
		if (
			from && to &&
			from.url.pathname === to.url.pathname &&
			from.url.search === to.url.search
		) return;
    if ( to && to.url.pathname.startsWith('/docs') ) return;
		requestAnimationFrame(() => {
			const loaf = document.getElementById('loaf');
			if (!loaf) return;
			loaf.style.animation = 'none';
			void loaf.offsetWidth;
			loaf.style.removeProperty('animation');
		});
	});
	onMount(() => {
		const updateGalleryNavbar = (event: Event) => {
			if (page.url.pathname.startsWith('/gallery'))
				showNavbar = (event as CustomEvent<boolean>).detail;
		};
		window.addEventListener('loaf-gallery-navbar-toggle', updateGalleryNavbar);

		// embedded frames inherit the flavor applied in the parent document (e.g. the
		// workshop preview's custom draft), so framed pages match their host
		let inheritParentFlavor: (() => void) | undefined;
		if (page.url.searchParams.has('embed') && window.parent !== window) {
			const parentRoot = (() => {
				try {
					return window.parent.document.documentElement;
				} catch {
					return null; // cross-origin parent; keep own flavor
				}
			})();
			if (parentRoot) {
				const copyFlavor = () => {
					const style = parentRoot.style;
					const variables: Record<string, string> = {};
					for (let i = 0; i < style.length; i++) {
						const key = style[i];
						if (key.startsWith('--loaf-')) variables[key] = style.getPropertyValue(key);
					}
					if (Object.keys(variables).length === 0) return;
					for (const [key, value] of Object.entries(variables))
						document.documentElement.style.setProperty(key, value);
					const type = parentRoot.getAttribute('data-flavor-type');
					if (type) document.documentElement.setAttribute('data-flavor-type', type);
				};
				copyFlavor();
				const observer = new MutationObserver(copyFlavor);
				observer.observe(parentRoot, { attributes: true, attributeFilter: ['style', 'data-flavor-type'] });
				inheritParentFlavor = () => observer.disconnect();
			}
		}

		return () => {
			window.removeEventListener('loaf-gallery-navbar-toggle', updateGalleryNavbar);
			inheritParentFlavor?.();
		};
	});

	const emotionImages = import.meta.glob<string>('../lib/assets/emotions/*.png', {
		eager: true,
		query: '?url',
		import: 'default'
	});
	registerEmotions(
		Object.entries(emotionImages).map(([path, src]) => ({
			name:
				path
					.split('/')
					.pop()
					?.replace(/\.png$/, '') ?? path,
			src
		}))
	); // example emotions
	import skypieaArt from '$lib/assets/flavorartwork/skypiea.gif';
	import alabastaArt from '$lib/assets/flavorartwork/alabasta.jpg';
	import romanceDawnArt from '$lib/assets/flavorartwork/romance-dawn.webp';
	import onigashimaArt from '$lib/assets/flavorartwork/onigashima.jpg';
	import elbaphArt from '$lib/assets/flavorartwork/elbaph.jpg';


	registerFlavors([
		{
			name: 'skypiea',
			description: '',
			iconSrc: skypieaArt,
			isDark: false,
			cssVariables: {
				'--loaf-surface': '#ffffff',
				'--loaf-text': '#282828',
				'--loaf-accent': '#4273fa',
				'--loaf-accent-secondary': '#455fa8',
				'--loaf-info': '#4273fa',
				'--loaf-surface-secondary': '#eaeef5',
				'--loaf-success': '#40d672',
				'--loaf-warning': '#ffd63a',
				'--loaf-error': '#f7374f',
				'--loaf-nav-bg': '#f4f4f4',
				'--loaf-nav-highlight': '#455fa8',
				'--loaf-nav-highlight-active': '#ffffff'
			}
		},
		{
			name: 'alabasta',
			description: '',
			iconSrc: alabastaArt,
			isDark: false,
			cssVariables: {
				'--loaf-surface': '#fffaee',
				'--loaf-text': '#2d3748',
				'--loaf-accent': '#7b9268',
				'--loaf-accent-secondary': '#3773F7',
				'--loaf-info': '#578EF5',
				'--loaf-surface-secondary': '#EBE2CC',
				'--loaf-success': '#16a34a',
				'--loaf-warning': '#F4BE38',
				'--loaf-error': '#dc2626',
				'--loaf-nav-bg': '#ffffff',
				'--loaf-nav-highlight': '#3773F7',
				'--loaf-nav-highlight-active': '#ffffff'
			}
		},
		{
			name: 'romance dawn',
			description: '',
			iconSrc: romanceDawnArt,
			isDark: false,
			cssVariables: {
				'--loaf-surface': '#ffffff',
				'--loaf-text': '#111111',
				'--loaf-accent': '#578EF5',
				'--loaf-accent-secondary': '#D24545',
				'--loaf-info': '#578EF5',
				'--loaf-surface-secondary': '#E8DAC3',
				'--loaf-success': '#40d672',
				'--loaf-warning': '#ffd63a',
				'--loaf-error': '#f7374f',
				'--loaf-nav-bg': '#f4f4f4',
				'--loaf-nav-highlight': '#000000',
				'--loaf-nav-highlight-active': '#ffffff'
			}
		},
		{
			name: 'onigashima',
			description: "",
			iconSrc: onigashimaArt,
			isDark: true,
			cssVariables: {
				'--loaf-surface': '#2b1a1a',
				'--loaf-text': '#fcefe3',
				'--loaf-accent': '#d6453d',
				'--loaf-accent-secondary': '#EDB308',
				'--loaf-info': '#d6453d',
				'--loaf-surface-secondary': '#442626',
				'--loaf-success': '#67A424',
				'--loaf-warning': '#f4b860',
				'--loaf-error': '#d6453d',
				'--loaf-nav-bg': '#442626',
				'--loaf-nav-highlight': '#EDB308',
				'--loaf-nav-highlight-active': '#000000'
			}
		},
		{
			name: 'elbaph',
			description: '',
			iconSrc: elbaphArt,
			isDark: false,
			cssVariables: {
				'--loaf-surface': '#ffffff',
				'--loaf-text': '#000000',
				'--loaf-accent': '#29674E',
				'--loaf-accent-secondary': '#DE7272',
				'--loaf-info': '#71951E',
				'--loaf-surface-secondary': '#E2D6C3',
				'--loaf-success': '#40d672',
				'--loaf-warning': '#ffd63a',
				'--loaf-error': '#f7374f',
				'--loaf-nav-bg': '#312216',
				'--loaf-nav-highlight': '#ffffff',
				'--loaf-nav-highlight-active': '#0000000'
			}
		}
	]);

	// CATPPUCCIN FLAVORS
	registerFlavors([
  {
    "name": "catppuccin latte rosewater",
    "description": "catppuccin catppuccin latte with rosewater accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#dc8a78",
      "--loaf-accent-secondary": "#dc8a78",
      "--loaf-info": "#dc8a78",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte flamingo",
    "description": "catppuccin catppuccin latte with flamingo accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#dd7878",
      "--loaf-accent-secondary": "#dd7878",
      "--loaf-info": "#dd7878",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte pink",
    "description": "catppuccin catppuccin latte with pink accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#ea76cb",
      "--loaf-accent-secondary": "#ea76cb",
      "--loaf-info": "#ea76cb",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte mauve",
    "description": "catppuccin catppuccin latte with mauve accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#8839ef",
      "--loaf-accent-secondary": "#8839ef",
      "--loaf-info": "#8839ef",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte red",
    "description": "catppuccin catppuccin latte with red accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#d20f39",
      "--loaf-accent-secondary": "#d20f39",
      "--loaf-info": "#d20f39",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte maroon",
    "description": "catppuccin catppuccin latte with maroon accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#e64553",
      "--loaf-accent-secondary": "#e64553",
      "--loaf-info": "#e64553",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte peach",
    "description": "catppuccin catppuccin latte with peach accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#fe640b",
      "--loaf-accent-secondary": "#fe640b",
      "--loaf-info": "#fe640b",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte yellow",
    "description": "catppuccin catppuccin latte with yellow accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#df8e1d",
      "--loaf-accent-secondary": "#df8e1d",
      "--loaf-info": "#df8e1d",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte green",
    "description": "catppuccin catppuccin latte with green accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#40a02b",
      "--loaf-accent-secondary": "#40a02b",
      "--loaf-info": "#40a02b",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte teal",
    "description": "catppuccin catppuccin latte with teal accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#179299",
      "--loaf-accent-secondary": "#179299",
      "--loaf-info": "#179299",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte sky",
    "description": "catppuccin catppuccin latte with sky accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#04a5e5",
      "--loaf-accent-secondary": "#04a5e5",
      "--loaf-info": "#04a5e5",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte sapphire",
    "description": "catppuccin catppuccin latte with sapphire accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#209fb5",
      "--loaf-accent-secondary": "#209fb5",
      "--loaf-info": "#209fb5",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte blue",
    "description": "catppuccin catppuccin latte with blue accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#1e66f5",
      "--loaf-accent-secondary": "#1e66f5",
      "--loaf-info": "#1e66f5",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin latte lavender",
    "description": "catppuccin catppuccin latte with lavender accent",
    "isDark": false,
    "cssVariables": {
      "--loaf-surface": "#eff1f5",
      "--loaf-text": "#4c4f69",
      "--loaf-accent": "#7287fd",
      "--loaf-accent-secondary": "#7287fd",
      "--loaf-info": "#7287fd",
      "--loaf-surface-secondary": "#e6e9ef",
      "--loaf-success": "#40a02b",
      "--loaf-warning": "#df8e1d",
      "--loaf-error": "#d20f39",
      "--loaf-nav-bg": "#dce0e8",
      "--loaf-nav-bg-hover": "#ccd0da",
      "--loaf-nav-highlight": "#4c4f69",
      "--loaf-nav-highlight-active": "#dce0e8"
    }
  },
  {
    "name": "catppuccin frappe rosewater",
    "description": "catppuccin catppuccin frappe with rosewater accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#f2d5cf",
      "--loaf-accent-secondary": "#f2d5cf",
      "--loaf-info": "#f2d5cf",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe flamingo",
    "description": "catppuccin catppuccin frappe with flamingo accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#eebebe",
      "--loaf-accent-secondary": "#eebebe",
      "--loaf-info": "#eebebe",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe pink",
    "description": "catppuccin catppuccin frappe with pink accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#f4b8e4",
      "--loaf-accent-secondary": "#f4b8e4",
      "--loaf-info": "#f4b8e4",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe mauve",
    "description": "catppuccin catppuccin frappe with mauve accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#ca9ee6",
      "--loaf-accent-secondary": "#ca9ee6",
      "--loaf-info": "#ca9ee6",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe red",
    "description": "catppuccin catppuccin frappe with red accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#e78284",
      "--loaf-accent-secondary": "#e78284",
      "--loaf-info": "#e78284",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe maroon",
    "description": "catppuccin catppuccin frappe with maroon accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#ea999c",
      "--loaf-accent-secondary": "#ea999c",
      "--loaf-info": "#ea999c",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe peach",
    "description": "catppuccin catppuccin frappe with peach accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#ef9f76",
      "--loaf-accent-secondary": "#ef9f76",
      "--loaf-info": "#ef9f76",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe yellow",
    "description": "catppuccin catppuccin frappe with yellow accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#e5c890",
      "--loaf-accent-secondary": "#e5c890",
      "--loaf-info": "#e5c890",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe green",
    "description": "catppuccin catppuccin frappe with green accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#a6d189",
      "--loaf-accent-secondary": "#a6d189",
      "--loaf-info": "#a6d189",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe teal",
    "description": "catppuccin catppuccin frappe with teal accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#81c8be",
      "--loaf-accent-secondary": "#81c8be",
      "--loaf-info": "#81c8be",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe sky",
    "description": "catppuccin catppuccin frappe with sky accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#99d1db",
      "--loaf-accent-secondary": "#99d1db",
      "--loaf-info": "#99d1db",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe sapphire",
    "description": "catppuccin catppuccin frappe with sapphire accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#85c1dc",
      "--loaf-accent-secondary": "#85c1dc",
      "--loaf-info": "#85c1dc",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe blue",
    "description": "catppuccin catppuccin frappe with blue accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#8caaee",
      "--loaf-accent-secondary": "#8caaee",
      "--loaf-info": "#8caaee",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin frappe lavender",
    "description": "catppuccin catppuccin frappe with lavender accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#303446",
      "--loaf-text": "#c6d0f5",
      "--loaf-accent": "#babbf1",
      "--loaf-accent-secondary": "#babbf1",
      "--loaf-info": "#babbf1",
      "--loaf-surface-secondary": "#292c3c",
      "--loaf-success": "#a6d189",
      "--loaf-warning": "#e5c890",
      "--loaf-error": "#e78284",
      "--loaf-nav-bg": "#232634",
      "--loaf-nav-bg-hover": "#414559",
      "--loaf-nav-highlight": "#c6d0f5",
      "--loaf-nav-highlight-active": "#232634"
    }
  },
  {
    "name": "catppuccin macchiato rosewater",
    "description": "catppuccin catppuccin macchiato with rosewater accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#f4dbd6",
      "--loaf-accent-secondary": "#f4dbd6",
      "--loaf-info": "#f4dbd6",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato flamingo",
    "description": "catppuccin catppuccin macchiato with flamingo accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#f0c6c6",
      "--loaf-accent-secondary": "#f0c6c6",
      "--loaf-info": "#f0c6c6",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato pink",
    "description": "catppuccin catppuccin macchiato with pink accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#f5bde6",
      "--loaf-accent-secondary": "#f5bde6",
      "--loaf-info": "#f5bde6",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato mauve",
    "description": "catppuccin catppuccin macchiato with mauve accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#c6a0f6",
      "--loaf-accent-secondary": "#c6a0f6",
      "--loaf-info": "#c6a0f6",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato red",
    "description": "catppuccin catppuccin macchiato with red accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#ed8796",
      "--loaf-accent-secondary": "#ed8796",
      "--loaf-info": "#ed8796",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato maroon",
    "description": "catppuccin catppuccin macchiato with maroon accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#ee99a0",
      "--loaf-accent-secondary": "#ee99a0",
      "--loaf-info": "#ee99a0",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato peach",
    "description": "catppuccin catppuccin macchiato with peach accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#f5a97f",
      "--loaf-accent-secondary": "#f5a97f",
      "--loaf-info": "#f5a97f",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato yellow",
    "description": "catppuccin catppuccin macchiato with yellow accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#eed49f",
      "--loaf-accent-secondary": "#eed49f",
      "--loaf-info": "#eed49f",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato green",
    "description": "catppuccin catppuccin macchiato with green accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#a6da95",
      "--loaf-accent-secondary": "#a6da95",
      "--loaf-info": "#a6da95",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato teal",
    "description": "catppuccin catppuccin macchiato with teal accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#8bd5ca",
      "--loaf-accent-secondary": "#8bd5ca",
      "--loaf-info": "#8bd5ca",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato sky",
    "description": "catppuccin catppuccin macchiato with sky accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#91d7e3",
      "--loaf-accent-secondary": "#91d7e3",
      "--loaf-info": "#91d7e3",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato sapphire",
    "description": "catppuccin catppuccin macchiato with sapphire accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#7dc4e4",
      "--loaf-accent-secondary": "#7dc4e4",
      "--loaf-info": "#7dc4e4",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato blue",
    "description": "catppuccin catppuccin macchiato with blue accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#8aadf4",
      "--loaf-accent-secondary": "#8aadf4",
      "--loaf-info": "#8aadf4",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin macchiato lavender",
    "description": "catppuccin catppuccin macchiato with lavender accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#24273a",
      "--loaf-text": "#cad3f5",
      "--loaf-accent": "#b7bdf8",
      "--loaf-accent-secondary": "#b7bdf8",
      "--loaf-info": "#b7bdf8",
      "--loaf-surface-secondary": "#1e2030",
      "--loaf-success": "#a6da95",
      "--loaf-warning": "#eed49f",
      "--loaf-error": "#ed8796",
      "--loaf-nav-bg": "#181926",
      "--loaf-nav-bg-hover": "#363a4f",
      "--loaf-nav-highlight": "#cad3f5",
      "--loaf-nav-highlight-active": "#181926"
    }
  },
  {
    "name": "catppuccin mocha rosewater",
    "description": "catppuccin catppuccin mocha with rosewater accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#f5e0dc",
      "--loaf-accent-secondary": "#f5e0dc",
      "--loaf-info": "#f5e0dc",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha flamingo",
    "description": "catppuccin catppuccin mocha with flamingo accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#f2cdcd",
      "--loaf-accent-secondary": "#f2cdcd",
      "--loaf-info": "#f2cdcd",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha pink",
    "description": "catppuccin catppuccin mocha with pink accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#f5c2e7",
      "--loaf-accent-secondary": "#f5c2e7",
      "--loaf-info": "#f5c2e7",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha mauve",
    "description": "catppuccin catppuccin mocha with mauve accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#cba6f7",
      "--loaf-accent-secondary": "#cba6f7",
      "--loaf-info": "#cba6f7",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha red",
    "description": "catppuccin catppuccin mocha with red accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#f38ba8",
      "--loaf-accent-secondary": "#f38ba8",
      "--loaf-info": "#f38ba8",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha maroon",
    "description": "catppuccin catppuccin mocha with maroon accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#eba0ac",
      "--loaf-accent-secondary": "#eba0ac",
      "--loaf-info": "#eba0ac",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha peach",
    "description": "catppuccin catppuccin mocha with peach accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#fab387",
      "--loaf-accent-secondary": "#fab387",
      "--loaf-info": "#fab387",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha yellow",
    "description": "catppuccin catppuccin mocha with yellow accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#f9e2af",
      "--loaf-accent-secondary": "#f9e2af",
      "--loaf-info": "#f9e2af",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha green",
    "description": "catppuccin catppuccin mocha with green accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#a6e3a1",
      "--loaf-accent-secondary": "#a6e3a1",
      "--loaf-info": "#a6e3a1",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha teal",
    "description": "catppuccin catppuccin mocha with teal accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#94e2d5",
      "--loaf-accent-secondary": "#94e2d5",
      "--loaf-info": "#94e2d5",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha sky",
    "description": "catppuccin catppuccin mocha with sky accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#89dceb",
      "--loaf-accent-secondary": "#89dceb",
      "--loaf-info": "#89dceb",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha sapphire",
    "description": "catppuccin catppuccin mocha with sapphire accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#74c7ec",
      "--loaf-accent-secondary": "#74c7ec",
      "--loaf-info": "#74c7ec",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha blue",
    "description": "catppuccin catppuccin mocha with blue accents",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#89b4fa",
      "--loaf-accent-secondary": "#89b4fa",
      "--loaf-info": "#89b4fa",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  },
  {
    "name": "catppuccin mocha lavender",
    "description": "catppuccin catppuccin mocha with lavender accent",
    "isDark": true,
    "cssVariables": {
      "--loaf-surface": "#1e1e2e",
      "--loaf-text": "#cdd6f4",
      "--loaf-accent": "#b4befe",
      "--loaf-accent-secondary": "#b4befe",
      "--loaf-info": "#b4befe",
      "--loaf-surface-secondary": "#181825",
      "--loaf-success": "#a6e3a1",
      "--loaf-warning": "#f9e2af",
      "--loaf-error": "#f38ba8",
      "--loaf-nav-bg": "#11111b",
      "--loaf-nav-bg-hover": "#313244",
      "--loaf-nav-highlight": "#cdd6f4",
      "--loaf-nav-highlight-active": "#11111b"
    }
  }
])
	if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/workshop/preview')) {
		initializeFlavors({ defaultFlavor: 'skypiea', storageKey: 'flavor' });
	}
</script>

<svelte:head>
	<title>loafkit ui</title>
	<script>
	</script>
	<link rel="icon" type="image/png" href="/favicon/favicon-96x96.png?v=2" sizes="96x96" />
	<link rel="icon" type="image/svg+xml" href="/favicon/favicon.svg?v=2" />
	<link rel="shortcut icon" href="/favicon/favicon.ico?v=2" />
	<link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png?v=2" />
	<meta name="apple-mobile-web-app-title" content="ciabi" />
	<link rel="manifest" href="/favicon/site.webmanifest?v=2" />
</svelte:head>

<!-- acts as a "body" tag that we have more control over. Example: when a mobile user reaches end of scroll. then the page starts scrolling to make typing and scrolling easier -->
{#if page.url.pathname.startsWith('/workshop/preview') || /^\/banner\/?$/.test(page.url.pathname) || page.url.searchParams.has('embed')}
	<Flavor name={page.url.searchParams.get('flavor') ?? undefined}>
		{@render children()}
	</Flavor>
{:else}
	<Basket>
		<FlavorPicker
			title="site flavors"
			description="pick your favorite"
			ButtonIcon={SiteFlavorIcon}
		/>

		<Loaf>
			{@render children()}
		</Loaf>

		{#if showNavbar || !page.url.pathname.startsWith('/gallery')}
			<Navbar position="left-bottom" class="site-navbar">
				<NavbarLogo src={navbarLogoSrc} alt="loafkit" />
				<NavTab label="home" Icon={HomeIcon} href="/" active={page.url.pathname === '/'} />
				<NavTab
					label="docs"
					Icon={DocsIcon}
					href="/docs/introduction/"
					active={page.url.pathname.startsWith('/docs/')}
				/>
				<NavTab
					label="workshop"
					Icon={PaletteIcon}
					href="/workshop/"
					active={page.url.pathname.startsWith('/workshop')}
				/>
				<NavTab
					label="gallery"
					Icon={GalleryIcon}
					href="/gallery/"
					active={page.url.pathname.startsWith('/gallery')}
				/>
				<NavTab label="lab" Icon={LabIcon} href="/lab/" active={page.route.id === '/lab'} />
				<NavTab
					label="updates"
					Icon={UpdatesIcon}
					href="/updates/"
					active={page.route.id === '/updates/[[version]]'}
				/>
			</Navbar>
		{/if}
	</Basket>
{/if}

<style>
	@media (max-width: 600px) {
		:global(.site-navbar) {
			--loaf-navbar-width: var(--loaf-touch-target);
		}
	}
</style>
