# Syntax Highlighting

The languages a fenced code block may be coloured in are listed in the `Grammars` catalogue of `src/index.core.ts`,
each with the aliases a block may state in its place and the import bringing its grammar in.

## Scope

The catalogue covers the 36 languages highlight.js itself curates as `common`, together with the configuration formats
a technical text fences: `apache`, `dockerfile`, `http`, `nginx`, `properties` and `protobuf`. 42 languages, 74
aliases.

The other 150 grammars highlight.js draws are deliberately left out. A code block naming one of them is rendered as
the text states it, unhighlighted, with no error and no request: the pipeline already takes that path for a grammar
that has not arrived yet or cannot be reached.

> [!CAUTION]
> Every entry costs each consumer build a lazy chunk, emitted whether or not the app ever fences that language: the
> full highlight.js catalogue emits 192 files and 1.3 MB into a `dist/assets`. Weigh a language against that before
> adding it, and prefer leaving a rarely fenced language plain.

## Adding a Language

1. Take the aliases from the installed release rather than writing them from memory:

	```shell
	node --input-type=module -e '
	import hljs from "highlight.js";
	const name = process.argv[1];
	const aliases = (hljs.getLanguage(name).aliases ?? []).join(" ");
	console.log(`\t"${name}": ["${aliases}", () => import("highlight.js/lib/languages/${name}")],`);
	' elixir
	```

2. Insert the entry in `Grammars`, keeping the alphabetical order.
3. Drop any alias another listed language already claims, as its name or as an alias of its own.
4. Run `npm run check -w @grafctory/clay-markdown`.

## Upgrading highlight.js

The suite holds every entry to the installed release, so the check is the whole procedure: the `Grammars` tests load
each grammar, compare its listed aliases against the ones the release draws it under, and print the differences. A
language the release has dropped fails on its import, and one whose aliases moved fails on the comparison.

## Why the Catalogue Is Written Out

Each entry carries a literal `import("highlight.js/lib/languages/<name>")`, and the repetition is load-bearing.

- **A single loader taking the name as a variable breaks in the browser.** A bundler splits a dynamic import only
	when it can read the path, and `@rollup/plugin-dynamic-import-vars`, which Vite builds on, rewrites relative paths
	alone. A bare specifier such as `` import(`highlight.js/lib/languages/${name}`) `` is left in the output untouched
	and unresolvable, with no chunk emitted and no warning raised. This was measured against Vite 8, not assumed.
- **`import.meta.glob` is a Vite transform**, so a published package cannot ask its consumers for it.
- **One lazy import of the whole library costs too much**: 305 kB gzipped for all 192 grammars, or 52 kB for
	`highlight.js/lib/common`, against 0.4 kB to 3 kB for the one grammar a page actually fences.

The aliases are listed only because a text is asked what it names before any grammar is fetched. Once a grammar
arrives, highlight.js takes its aliases in itself, so nothing registers them from this table.
