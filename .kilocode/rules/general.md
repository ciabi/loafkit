# 🧠 general.md

for kilocode, not humans. see contributing.md if looking to contribute or read.

## 🧩 general principles

follow these guidelines wherever applicable:

- ❌ **do not read `.env` files.**
- 🧱 **avoid bandage fixes** and inefficient code unless absolutely necessary.
- ♻️ **keep code consistent** and follow the **dry (don’t repeat yourself)** principle.
- 📚 **always reference the latest documentation** for the services or tools you use.
- 🔹 **break tasks into small, manageable steps.**
- 🌱 **keep long-term effects in mind** when designing or changing systems.
- 👀 **write readable code** — aim for clarity suitable for an _intermediate developer._
- ⚖️ **prioritize simplicity over complexity.** be concise, efficient, and avoid overengineering.
- 🧭 **before changing something,** check related docs and ensure it’s still up to date.

---

## ✨ style guide

### 🧠 philosophy

use the [**moist principle**](https://medium.com/@slavik57/why-should-you-write-moist-code-8d127e2c0075)

> **moist (modularize only if something tangible)** balances between wet and dry.
>
> - **wet** = duplication, extra testing, and bug spread.
> - **overly dry** = premature abstraction and wasted time.
>
> **moist** = allow repetition until patterns clearly emerge.
> only modularize when:
>
> - multiple real use cases exist
> - a clear api and meaningful name are possible
> - the abstraction reduces, not adds, complexity

---

### 🧱 structure & components

- create **type files only** when both `.ts` and `.svelte` files are involved.
- keep code **simple, readable, and consistent.**
- prefer **tabs** for indentation.
- use naming conventions:
  - `camelCase` → variables, functions, and classes
  - `PascalCase` → components
  - `kebab-case` → filenames

- **avoid hardcoding values** in components.
- **keep components small.** if they grow large, split them into smaller ones.
  - if repetition increases, refactor into reusable components.

- for **variable content**, use **container components**:
  - e.g. `Popover` with `<slot></slot>` for flexible inner content.

---

## 🎨 css guidelines

- follow the [**bem methodology**](https://en.bem.info/methodology/quick-start/) for class naming.
- ❌ **do not use tailwind css.**
- ♿ **maintain accessibility** in all styling choices.
- 🧩 keep css **dry**:
  - instead of making separate dark-mode variants for every button (e.g., success, warning, error), use **filters or variables** like a `Darkness` filter.
