# References

- [unified](https://unifiedjs.com/) - processing pipeline the Markdown renderer is built on
  ([GitHub](https://github.com/unifiedjs/unified))
- [remark-parse](https://remark.js.org/) - Markdown parser feeding the pipeline
  ([GitHub](https://github.com/remarkjs/remark/tree/HEAD/packages/remark-parse))
- [remark-frontmatter](https://github.com/remarkjs/remark-frontmatter) - front matter support
- [remark-github-blockquote-alert](https://jaywcjlove.github.io/remark-github-blockquote-alert) - GitHub alert blocks
  ([GitHub](https://github.com/jaywcjlove/remark-github-blockquote-alert))
- [mdast-util-gfm](https://github.com/syntax-tree/mdast-util-gfm) - GitHub Flavored Markdown support in the Markdown
  tree
- [micromark-extension-gfm](https://github.com/micromark/micromark-extension-gfm) - GitHub Flavored Markdown support in
  the tokenizer
- [mdast-util-find-and-replace](https://github.com/syntax-tree/mdast-util-find-and-replace) - text replacement in the
  Markdown tree, for emoji shortcodes
- [gemoji](https://github.com/wooorm/gemoji) - GitHub emoji shortcode table
- [remark-rehype](https://github.com/remarkjs/remark-rehype) - bridge from the Markdown tree to the HTML tree
- [rehype-slug](https://github.com/rehypejs/rehype-slug) - heading anchors
- [hast-util-heading-rank](https://github.com/syntax-tree/hast-util-heading-rank) - heading levels in the HTML tree
- [unist-util-visit](https://github.com/syntax-tree/unist-util-visit) - syntax tree traversal
- [hast-util-to-jsx-runtime](https://github.com/syntax-tree/hast-util-to-jsx-runtime) - renders the HTML tree as Preact
  elements
- [lowlight](https://github.com/wooorm/lowlight) - syntax highlighting of code fences as HTML trees
- [highlight.js](https://highlightjs.org/) - language grammars behind the highlighting
  ([GitHub](https://github.com/highlightjs/highlight.js))
- [@types/hast](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/hast) - HTML tree types the
  published declarations expose
- [@types/mdast](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/mdast) - Markdown tree types the
  sources are typed against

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
