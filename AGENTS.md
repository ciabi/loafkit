# AGENTS.md

## 1. Session Setup & Boundaries

- **Fresh-chat onboarding:** Read [PROJECT-HANDOFF.md](PROJECT-HANDOFF.md) for current state, [DESIGN.md](DESIGN.md) for visual direction, and [DOCUMENTATION.md](DOCUMENTATION.md) for voice and writing standards. Treat the handoff as a snapshot, not authorization to resume old tasks.
- **State & memory:** Store Loafkit-specific decisions, preferences, and work status in the owning project Markdown file—not Mnemosyne. Use [PROJECT-HANDOFF.md](PROJECT-HANDOFF.md) only for temporary state and unresolved work.
- **Discussion vs. execution:** Brainstorming is not authorization to implement. Do not start design processes, edit files, or launch workers when the user is only exploring ideas.
- **Scope & git hygiene:** A code-change request does not authorize commits, pushes, tags, publication, or deployment. Preserve unrelated and concurrent work.
- **Code-only mode:** When given explicit code-only instructions, restrict work to edits and source/diff review—no tests, lint/type checks, browser checks, servers, builds, or packaging. State this verification limit honestly in your summary; it applies only to that task.
- **Delegation:** Keep delegated tasks focused with a clear goal, scope, and acceptance criteria. Reuse the established tools (and sessions if relevant), preserve permission boundaries, and let workers inspect the relevant code directly rather than duplicating their investigation.

---

## 2. Implementation Workflow

1. **Inspect before editing:** Use Repowise first to locate the relevant components, symbols, usages and dependencies, then read the actual source and closest implementation before changing them. Keep exploration proportional—do not audit the entire repository.
   - Prefer targeted `get_context` queries, batching related targets, and `search_codebase` over broad repository searches and oversized file reads. Verify recommendations against current source rather than treating generated summaries or health scores as authority.
   - Read shared/global CSS directly: Repowise can locate these files, but does not fully index their cascade, inheritance or styling relationships.
   - Include relevant uncommitted work when refreshing the index: `repowise update --working-tree --index-only --no-agents --cascade-budget 1000`. Refresh when the task needs newer facts, not repeatedly just because the checkout is dirty. If Repowise is unavailable, state the limitation and fall back to targeted source reads/searches; do not stall or infer that missing results mean missing code.
2. **Reuse before creating:** Check for existing components, helpers, dependencies, tokens, or CSS patterns before introducing new ones. Extend or compose existing pieces rather than building parallel solutions.
3. **Follow project contracts:** Adhere to public prop naming conventions in `COMPONENTS.md`, preserving native HTML semantics and domain-specific names.
4. **Justify departures:** If you find an existing pattern does not fit, explain the concrete mismatch before introducing a new approach. (this is not an excuse to stop working)
5. **Update the component gallery:** Whenever you add or modify a UI component, prop, variant, interaction, or responsive behavior, update `src/routes/gallery/+page.svelte` in the same change:
   - Edit the existing page in place (never delete and recreate).
   - Add a concise, focused example that visibly exercises the new behavior while reusing existing sections, styles, and components where practical.
     - NOTE: IF AN EXAMPLE ALREADY EXISTS FOR THAT COMPONENT, SEE IF YOU CAN EXTEND IT INSTEAD TO PREVENT DUPLICATION AND BLOATING THE GALLERY
6. **Summarize clearly:** In your completion summary, briefly name the existing files or patterns you followed and explain any intentional departures.

---

## 3. UI & Design Framework

- **Design direction:** Start with the user's task and [DESIGN.md](DESIGN.md). Preserve intentional hierarchy, density, personality, and delight—simplicity does not require making everything visually minimal.


### Design Review

- For repeated UI patterns, review one representative rendered composition before extending it across variants.
- Evaluate the composition holistically (alignment with `DESIGN.md`, proper component reuse, no duplicated info/styles, clear task completion)—not merely as a checklist of controls. Keep verification proportional to the change.

---

## 4. Writing & Documentation

- **Canonical guide:** Read [DOCUMENTATION.md](DOCUMENTATION.md) before writing or editing docs, READMEs, API references, or user-visible example copy.
- **Voice & structure:** Use `write-as-wheatwhole` as the default prose voice and `technical-docs-writing` for documentation structure and completeness (unless a task-specific voice is requested).


---

## 5. Code & CSS Style Guide

### Architecture & Modularity

- **Follow MOIST (Modularize Only If Something Tangible):** Allow repetition until clear patterns emerge across multiple real use cases, then extract a focused module or component with a clean API. Avoid both widespread duplication (WET) and premature, speculative abstraction (overly DRY).
- **Focused components:** Split components when it establishes a meaningful boundary—not just to shorten a file. Separate reusable container behavior from variable content using the project's supported composition patterns.
- **Type files:** Only create separate type files for components that span both `.ts` and `.svelte` files.

### Formatting & Naming

| Construct | Convention | Example |
| :--- | :--- | :--- |
| **Indentation** | Tabs | `\t` |
| **Variables, functions, classes** | `camelCase` | `activeItemCount` |
| **Components** | `PascalCase` | `ActionMenu.svelte` |
| **Files** | `kebab-case` | `user-profile.ts` |

### CSS

- **Naming:** Use [BEM](https://en.bem.info/methodology/quick-start/) (`block__element--modifier`).
- **No Tailwind:** Do not use Tailwind CSS.
- **Tokens & themes:** Reuse semantic color tokens across light and dark themes. Keep foregrounds paired with their backgrounds, use explicit overrides only when needed (see [DESIGN.md](DESIGN.md)), and ensure all styles remain accessible.