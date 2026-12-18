> [!CAUTION]
>
> - **ONLY** modify code when explicitly requested or clearly required.
> - **NEVER** make unsolicited changes or revert **unrelated** user edits.
> - **ALWAYS** monitor IDE diagnostics when working on a file

> [!CAUTION]
> Activating and following skill guidance is **MANDATORY** for every task. Before starting any work, identify and
> activate all relevant skills. Skill instructions are binding and override default behaviours. When in doubt about
> whether skill guidance is current, relevant skills MUST be reloaded.

# Overview

Grafctory Clay is the general-purpose component layer of the Grafctory stack: the app-wide services, widgets, layouts
and movable items an interface is assembled from, with no commitment to a data model. The monorepo collects the
rendering-layer packages, each sitting directly under `packages/` (for example `packages/clay/`).

Clay **NEVER** depends on `@grafctory/blue`, `@grafctory/qest` or `@grafctory/keep`: a component needing a shape or a query
is out of scope, and belongs to a linked data layer built outside this repository.

# References

- [preact](https://preactjs.com/guide/v10/getting-started) - Fast 3kB alternative to React with the same API, the
	rendering layer every package renders with and takes as a peer dependency
	([GitHub](https://github.com/preactjs/preact))
- [@grafctory/core](https://github.com/grafctory/core) - Core utilities and shared types, providing the state primitives
	the headless components are built on
- [@grafctory/http](https://github.com/grafctory/http) - Composable middleware for the standard fetch API, providing the
	client the shared fetch context wraps
- [@grafctory/skin](https://github.com/grafctory/skin) - Essential design tokens and styles, providing the token contract
	and the stylesheet every component sheet reads from
- [lucide-preact](https://lucide.dev/guide/packages/lucide-preact) - icon set the widgets and the specimen draw from
	([GitHub](https://github.com/lucide-icons/lucide/tree/HEAD/packages/lucide-preact))
- [happy-dom](https://github.com/capricorn86/happy-dom) - browser environment the component tests run in
- [@preact/preset-vite](https://github.com/preactjs/preset-vite) - Vite preset compiling the specimen's Preact
	components

# NPM Scripts

- **`npm run clean`** - Remove dependencies and build artefacts
- **`npm run prime`** - Install dependencies from the lockfile
- **`npm run setup`** - Configure for local development
- **`npm run build`** - Compile sources and generate docs
- **`npm run check`** - Run the test suite
- **`npm run proof`** - Build and serve docs
- **`npm run watch`** - Serve the specimen page with live reload

# Package Layout

The root `package.json` `workspaces` glob (`packages/*`) covers the packages, each in its own directory immediately
under `packages/` (for example `packages/clay`).

A package compiles against its siblings through their `dist`, so each `tsconfig.build.json` is `composite` and names
those siblings under `references`, and the package `build` runs `tsc -b`: the compiler settles the order and brings a
stale sibling up to date first, whatever order the workspaces are visited in. A package added here declares a reference
for every `@grafctory/clay*` dependency it takes, or it compiles against whatever its sibling last left behind. The build
is incremental, its cache being the `tsconfig.build.tsbuildinfo` each package's `clean` removes alongside `dist`:
deleting `dist` by hand leaves that cache claiming the outputs are current, and the next build emits nothing.

Every package is a Preact binding: `clay` for the app-wide services a component is wired to, `clay-widgets` for the
widgets, layouts and glyphs an interface is assembled from, and `clay-markdown` for Markdown documents. Headless
behaviour carries **NO** dependency on a rendering framework: it lives in `@grafctory/core` and in `*.core.ts`
modules, and any other rendering layer added later gets binding packages of its own. A binding package adds observation
and rendering over state it never redefines: behaviour lives in framework-agnostic `@grafctory/core` state objects, so a
second binding reaches the same behaviour without restating it.

## Package Distribution

A package boundary is drawn only where it spares a consumer something: an install, a peer dependency, or a release to
track. Bundle weight never justifies a split, since every module keeps its own subpath export and an app bundles only
what it imports.

- **One widget core**: widgets and layouts share `clay-widgets` whatever their role. A leaf/container split spares
	nobody anything, since containers build on leaves and an app taking one installs both, and it forces a placement call
	on every new widget. Concern groups fail the same test: they depend on one another and share no third-party stack, so
	they multiply manifests, versions and changelogs for no install saving. One package per component pays off only where
	components are adopted one by one, which a toolkit of this size does not see.
- **Heavy stacks apart**: a module group gets a package of its own when it is the only reason its neighbours would
	install a third-party stack. `clay-markdown` carries the Markdown processing pipeline, keeping the widget core down to
	Preact, the glyph catalogue and the Grafctory foundations.
- **Glyphs inside**: the `icon` module stays in `clay-widgets`. It is a role mapping over a glyph catalogue taken as a
	peer dependency, so a package of its own would spare nothing: every widget package needs it, and the catalogue reaches
	every widget consumer either way.
- **Services unchanged**: `clay` holds the app-wide contexts and hooks every other package builds on, headless hooks
	included: a capability reduced to a context and hooks, with no third-party stack, is a module of `clay` rather than a
	package of its own, as `transfer` is.

A package holding a collection takes a plural name (`clay-widgets`), and one holding a single capability takes the name
of that capability (`clay-markdown`). Packages and modules are named after what they contribute, never after the library
or the gesture they contribute it with: `transfer` names moving items, whether by drag or by menu.

# Transfers

`@grafctory/clay/transfer` carries state and behaviour only: every widget moving things draws its own grip, menu, drop
indicator and drag states, reading the existing `@grafctory/skin` roles, with no tokens of its own. The design record
behind it (no keyboard dragging, menus as the single-pointer path, native drag and drop, MIME types as kinds) is in the
module documentation, which also lists what the module guarantees and what each widget still owes for WCAG 2.2 AA.

- A widget offers every move it allows through a visible control: the grip doubling as the menu button where moving is
	the item's sole action, or an overflow (⋯) menu button where the item is dragged by its whole surface; never both on
	one item
- A widget accepting files beside a drop zone offers a native file input as well, WCAG 2.5.7 asking a single-pointer
	path for every drag

# Package Summaries

Every package states its summary in three places, which **MUST** be kept aligned:

- `packages/<package>/package.json` `description` - `<summary> for @grafctory/clay.`
- `packages/<package>/README.md`, first line after the badge - the same sentence, with `@grafctory/clay` linked to the
	project repository
- the root `README.md` package table - `<summary>` with the rendering layer left off, since the rows sit under prose
	that already states it (`Contexts and hooks`, not `Preact contexts and hooks`)

The suffix names the project repository as `@grafctory/clay`, for every package alike.

A package carrying a `src/index.ts` states it in a fourth place, that module's doc definition line, as `<summary>.`
without the family suffix. Revising one **ALWAYS** means revising the others.

A package `README.md` **Usage** section opens with a note pointing at the API reference, then carries what a consumer
has to know to put the package to work, stubbed as `{TBD: usage overview and examples}` until written. The note links
the root of the package reference, `https://grafctory.github.io/clay/modules/_grafctory_<package>.html`, and **NEVER**
the site root, a module page, or a table of them.

# Design Precedent

[Atlassian](https://atlassian.design/) is the design system Clay is closest to. Check it before settling a component
contract or a theming question:

- A **component question** goes to the [Forge UI Kit](https://developer.atlassian.com/platform/forge/ui-kit/components/)
	for how a component surface is cut, and to the design system for the behaviour a component owes
- A **theming question** goes to the [token layer](https://atlassian.design/foundations/tokens): where upstream solves a
	variant through tokens, a Clay component solving it through props is a tell worth questioning

Upstream precedent is an argument, never a mandate. Ideas travel freely, while prose, tables and figures stay upstream:
link them, never reproduce them, and write whatever is borrowed in the Grafctory register.

# Component State

A component holding state declares it as a `@grafctory/core` state object and adopts it with `useModel` from
`@grafctory/clay/model`, reading data and transitions straight off the model:

```tsx
const { labels, active, select } = useModel(() => createTabs({ labels: Object.keys(panels) }));
```

- A transition renders the component again on its own, so a handler just calls it; a transition changing nothing renders
	nothing, and a zero-argument one is passed straight as a handler.
- A transition starts from the state the render read and notifies asynchronously: two calls in one handler land where
	one does, and the data read alongside keeps the earlier value until the next render.
- The factory runs on the first render only, so the model keeps the props as they stood then: a prop changing later
	**NEVER** reaches it, unless it is listed as a dependency. A model created from props lists them, and is created again
	from the factory whenever one changes, losing the state it reached:

	```tsx
	const { model: slice, focus } = useModel(() => createWindow({ model }), [model]); // a new query starts from the first items
	```
- Behaviour outgrowing a single widget moves to a sibling `*.core.ts` module as a headless component of its own, leaving
	the widget only what it renders: `Tabs` in `tabs.tsx`, the state it adopts in `tabs.core.ts`.

A `*.core.ts` module carries what the module beside it is built on. Where that is behaviour, the module is a headless
component in its own right and **NEVER** an internal appendix of the widget: it carries **NO** dependency on Preact, is
tested without a DOM, and is documented and versioned like any other module.

A `*.core.ts` module is **NEVER** exported: every package `exports` blocks the `.core` subpaths with a
`"./*.core": null`
entry, so a consumer meets its types only through the published signatures naming them. The generated reference still
carries it like any other module, a type declared there being public wherever a published signature names it: TypeDoc
drops a symbol whose module is excluded, re-exported or not, so excluding these would leave a public type undocumented.

A binding package whose widgets draw the same parts alike keeps them in an `index.tsx` module: it holds rendering, never
behaviour, offers consumers nothing, and so is left out of the reference by `typedoc.json` and blocked by a
`"./index": null` entry, the package declaring no root entry point. Its rules sit in the package `index.css`
stylesheet, which the module imports.

A module handing out a third-party catalogue under names of its own keeps the bare re-exports in a sibling `*.core.ts`
module, left out of the reference by `typedoc.json`, which names each such module: the documented module beside it is
the only path a consumer imports, and carries the comment the catalogue is described by. `icon.ts`
documents the `Icon` namespace it hands out, `icon.core.ts` names the glyph each role stands for.

A widget renders a `<clay-*>` custom element through `createElement`, with its rules in a sibling stylesheet the module
imports. The prefix is carried by the element, which the DOM requires to be hyphenated, and **NEVER** by the exported
component, which the module path already places: `Tabs` in `tabs.tsx`, rendering `<clay-tabs>` styled by `tabs.css`.

> [!CAUTION]
> Every sheet here is built on `@grafctory/skin`: activate `css-developer` before touching one. Its `skin`, `meaning`,
> `palettes` and `viewports` task skills carry the design system discipline and vocabularies a Clay widget follows.

# Shared Utilities

Reach for `@grafctory/core` before writing a helper: its `state`, `strings`, `arrays` and `structures` entry points
already cover the state primitives alongside the common collection and value operations. A hand-rolled equivalent
duplicates tested code and drifts from it, missing the edge cases the shared one handles.

Keep a local helper only where the shared one genuinely doesn't fit, and record in its doc comment what the difference
is, so the next reader doesn't take it for an oversight.

# Immutable Results

Every object or array a public API hands out, hook results, tuples and context values included, **MUST** be passed
through `immutable()` from `@grafctory/core/values`, so a consumer can never change state it does not own. Values taken
from outside, such as parsed JSON or a caller's initial value, are frozen too before they are handed back; an array
rebuilt by a transition is frozen anew, while one left unchanged keeps its identity so the context renders nothing.

# Testing

The root `vitest.config.ts` resolves imports of symlinked `@grafctory/*` packages, both workspace packages and siblings
linked by `npm run setup`, to the TypeScript source their `@grafctory/source` export entries declare, so tests run
against `src/` without a prior build. Packages installed from the registry keep resolving to their published `dist`.

> [!CAUTION]
> **NEVER** enable `@grafctory/source` through vitest `resolve.conditions`. Published manifests carry the condition
> while their packages ship no `src/`, and Vite does not fall back to `default` on a missing target, so a global
> condition breaks every package installed from the registry that declares it, as happens under `npm ci` in CI.

The root `vitest.config.ts` also sets the `happy-dom` environment for every test, so a suite runs alike under
`npm run check` and from the IDE, which reads the config but not the flags a package script passes. Environment settings
belong there, never on the `check` command line. Headless state still never relies on the DOM it is given.

# Specimen

Each specimen page lists its samples in the order its outline shows them, so a reader meets an element before the
elements built from it:

- **Groups run top-down**: from the structure of a screen to the parts it holds, as shells, then layouts, content,
	navigation, controls and signals, then glyphs; helpers wrapping other elements rather than drawing anything, such as
	scopes, last
- **Items run simple to complex**: within a group, an element precedes the elements built on it, as `Stack` precedes
	`Card`
- **Shells stand alone**: a shell fills the window, so its outline entry opens a screen of its own in a new tab, laying
	the shell out and documenting it, rather than a section nesting a second frame inside the page

A sample added to a page takes the place these rules give it, never the end of its group by default.

# Version Management

All workspace packages share the root `package.json` version. Beyond the `version` fields the release flow already
cascades, update the internal `@grafctory/clay*` dependency ranges in every `packages/**/package.json` to match. The
specimen, a self-standing app outside the workspaces, takes the packages it shows through `file:` links rather than
ranges, so it follows every version without being touched, and a newly cut line never leaves it asking the registry
for an unpublished release.

When adding, removing, or renaming packages, update the package table in the root `README.md` Installation section to
match.
