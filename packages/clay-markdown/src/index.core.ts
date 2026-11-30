/*
 * Copyright © 2026 Metreeca srl
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * Markdown document processing.
 *
 * Turns a Markdown text into the document it describes, leaving a view nothing to do but render it. The reading
 * follows GitHub, from the Markdown it flavours to the ids it gives headings, and the document carries what
 * assistive technologies and keyboard users are owed beyond what a text states. A link naming an unsafe protocol
 * is dropped, raw HTML is never carried through, and a link to a Markdown file points at the route serving it.
 *
 * Colouring fenced code and reading emoji shortcodes call for data a text names rather than carries, so a reader
 * downloads the grammar of a language, or the table naming the shortcodes, only once a text they are reading states
 * one, and never for the languages and the shortcodes they never meet. A document is ready before any of that
 * arrives, stating its code and its shortcodes as the text does, and ready again the moment it lands. Nothing a
 * reader needs is ever held back for a download, and data that cannot be reached leaves the text exactly as written.
 *
 * Code is coloured in the languages highlight.js itself curates as common, together with the configuration formats a
 * technical text fences, and code in any other language reads exactly as the text states it.
 *
 * @module index.core
 */

import { type Optional } from "@grafctory/core";
import { unique } from "@grafctory/core/arrays";
import { createState } from "@grafctory/core/state";
import { immutable } from "@grafctory/core/values";
import type { Element, ElementContent, RootContent, Root as Tree } from "hast";
import { headingRank } from "hast-util-heading-rank";
import type { LanguageFn } from "highlight.js";
import { createLowlight } from "lowlight";
import { findAndReplace } from "mdast-util-find-and-replace";
import { gfmFromMarkdown } from "mdast-util-gfm";
import type { Root } from "mdast";
import { gfm } from "micromark-extension-gfm";
import rehypeSlug from "rehype-slug";
import remarkFrontmatter from "remark-frontmatter";
import { remarkAlert } from "remark-github-blockquote-alert";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import type { Processor } from "unified";
import { unified } from "unified";
import { visit } from "unist-util-visit";


/**
 * The languages a code block may be coloured in, keyed by the name highlight.js draws each under, each stating the
 * aliases a block may name it by and the import bringing its grammar in. The catalogue covers the languages
 * highlight.js curates as common together with the configuration formats a technical text fences, and code in any
 * other language reads exactly as the text states it, with no grammar ever fetched for it.
 *
 * @hidden
 */
export const Grammars: Readonly<Record<string, readonly [string, () => Promise<{ default: LanguageFn }>]>> = {

	"apache": ["apacheconf", () => import("highlight.js/lib/languages/apache")],
	"bash": ["sh zsh", () => import("highlight.js/lib/languages/bash")],
	"c": ["h", () => import("highlight.js/lib/languages/c")],
	"cpp": ["cc c++ h++ hpp hh hxx cxx", () => import("highlight.js/lib/languages/cpp")],
	"csharp": ["cs c#", () => import("highlight.js/lib/languages/csharp")],
	"css": ["", () => import("highlight.js/lib/languages/css")],
	"diff": ["patch", () => import("highlight.js/lib/languages/diff")],
	"dockerfile": ["docker", () => import("highlight.js/lib/languages/dockerfile")],
	"go": ["golang", () => import("highlight.js/lib/languages/go")],
	"graphql": ["gql", () => import("highlight.js/lib/languages/graphql")],
	"http": ["https", () => import("highlight.js/lib/languages/http")],
	"ini": ["toml", () => import("highlight.js/lib/languages/ini")],
	"java": ["jsp", () => import("highlight.js/lib/languages/java")],
	"javascript": ["js jsx mjs cjs", () => import("highlight.js/lib/languages/javascript")],
	"json": ["jsonc json5", () => import("highlight.js/lib/languages/json")],
	"kotlin": ["kt kts", () => import("highlight.js/lib/languages/kotlin")],
	"less": ["", () => import("highlight.js/lib/languages/less")],
	"lua": ["pluto", () => import("highlight.js/lib/languages/lua")],
	"makefile": ["mk mak make", () => import("highlight.js/lib/languages/makefile")],
	"markdown": ["md mkdown mkd", () => import("highlight.js/lib/languages/markdown")],
	"nginx": ["nginxconf", () => import("highlight.js/lib/languages/nginx")],
	"objectivec": ["mm objc obj-c obj-c++ objective-c++", () => import("highlight.js/lib/languages/objectivec")],
	"perl": ["pl pm", () => import("highlight.js/lib/languages/perl")],
	"php": ["", () => import("highlight.js/lib/languages/php")],
	"php-template": ["", () => import("highlight.js/lib/languages/php-template")],
	"plaintext": ["text txt", () => import("highlight.js/lib/languages/plaintext")],
	"properties": ["", () => import("highlight.js/lib/languages/properties")],
	"protobuf": ["proto", () => import("highlight.js/lib/languages/protobuf")],
	"python": ["py gyp ipython", () => import("highlight.js/lib/languages/python")],
	"python-repl": ["pycon", () => import("highlight.js/lib/languages/python-repl")],
	"r": ["", () => import("highlight.js/lib/languages/r")],
	"ruby": ["rb gemspec podspec thor irb", () => import("highlight.js/lib/languages/ruby")],
	"rust": ["rs", () => import("highlight.js/lib/languages/rust")],
	"scss": ["", () => import("highlight.js/lib/languages/scss")],
	"shell": ["console shellsession", () => import("highlight.js/lib/languages/shell")],
	"sql": ["", () => import("highlight.js/lib/languages/sql")],
	"swift": ["", () => import("highlight.js/lib/languages/swift")],
	"typescript": ["ts tsx mts cts", () => import("highlight.js/lib/languages/typescript")],
	"vbnet": ["vb", () => import("highlight.js/lib/languages/vbnet")],
	"wasm": ["", () => import("highlight.js/lib/languages/wasm")],
	"xml": ["html xhtml rss atom xjb xsd xsl plist wsf svg", () => import("highlight.js/lib/languages/xml")],
	"yaml": ["yml", () => import("highlight.js/lib/languages/yaml")],

};


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


/**
 * The shortcodes a text states, naming the emoji each stands for, as the `gemoji` table names them.
 */
const Shortcode = /:(\+1|[-\w]+):/;

/**
 * The language a fenced code block opens with, delimited as CommonMark delimits a fence, so that a text can be asked
 * what it names before it is parsed. A word matched here that names no grammar is passed over, so a reading that
 * finds a language the text never states costs nothing beyond the lookup that turns it away.
 */
const Fence = /^ {0,3}(?:`{3,}|~{3,})[ \t]*([^\s`]+)/gm;

/**
 * The language a fenced code block states, as `remark-rehype` classes it.
 */
const Language = /^language-(.+)$/;

/**
 * The key the shortcode table is loaded under, which no grammar name can take.
 */
const Emoji = "";

/**
 * The protocols a link or a source may name; anything else could run script or load content from outside the page.
 */
const SafeProtocol = /^(https?|ircs?|mailto|xmpp)$/i;

/**
 * An image source ending with a percentage of the width of the block holding the image, from `#1` to `#100`.
 */
const WidthHint = /^(.*)#([1-9]\d?|100)$/;

/**
 * A list nested in a task list item, whose text labels the checkboxes of its own items rather than the one above them.
 */
const NestedList = /^(ul|ol)$/;

/**
 * A key and the value a line of YAML front matter declares for it.
 */
const Declaration = /^\s*(\w+)\s*:\s*(.*?)\s*$/gm;


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

const pipeline = unified()
	.use(remarkParse)
	.use(remarkFrontmatter)
	.use(remarkGFM)
	.use(remarkAlert)
	.use(remarkEmoji)
	.use(remarkCode)
	.use(remarkRehype)
	.use(rehypeSlug)
	.use(rehypeHighlights)
	.use(rehypeAlerts)
	.use(rehypeLinks)
	.use(rehypeImages)
	.use(rehypeAccess);

const lowlight = createLowlight();

/**
 * The loads taken on so far, keyed by the grammar they bring in or by {@link Emoji}, each settled once what it brought
 * in is in place. A key is kept whether its load succeeded or failed, so a resource that cannot be reached is asked
 * for once only, and the documents naming it stay readable without it rather than retrying on every render.
 */
const loads = new Map<string, Promise<void>>();

/**
 * The keys of the loads that have settled.
 */
const settled = new Set<string>();

/**
 * The emoji each shortcode names, filled in once the table has been loaded.
 */
const shortcodes = new Map<string, string>();

/**
 * The language a code block states, read under its own name and under every alias the catalogue gives it.
 */
const names = new Map<string, string>(Object.entries(Grammars).flatMap(([name, [aliases]]) =>
	[name, ...aliases.split(" ").filter(alias => alias !== "")].map((stated): [string, string] => [stated, name])
));


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Front matter values.
 *
 * Maps each key a Markdown text declares in its YAML front matter to the value it is given, read as a plain string.
 */
export interface Meta {

	readonly [key: string]: string

}


/**
 * Deferred document resources.
 *
 * Tells a widget that a document can now be shown more completely than it was. Every load that lands moves these
 * resources on, so the widget renders the text again and the code and the shortcodes it was showing plainly take
 * the form the text asked for, one load at a time and without the reader waiting on any of them.
 */
export interface Resources {

	/**
	 * How far the resources have moved on, growing with every load that lands. A document rendered at a higher count
	 * shows everything the loads up to that point brought in, and nothing of the loads after it.
	 */
	readonly loads: number

	/**
	 * Takes in a load that has landed.
	 *
	 * @returns Resources standing one load further on than these
	 */
	loaded(): this

}


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Creates deferred document resources.
 *
 * @returns Immutable {@link Resources} with no load yet taken in
 */
export function createResources(): Resources {
	return createState<Resources>({

		loads: 0,

		loaded() {
			return { loads: this.loads+1 };
		}

	});
}


/**
 * Fetches what a text names but does not carry.
 *
 * Brings in the grammar of every language the fenced code blocks of `text` name, under that name or under the
 * language it is an alias of. Brings in the table naming the emoji too, if `text` carries a shortcode. A language
 * the catalogue does not colour is passed over, and the code blocks naming it stay as the text states them.
 *
 * @param text The Markdown text about to be rendered
 *
 * @returns A promise settled once everything `text` names is in place, or `undefined` if all of it already was, so
 * that a caller renders a second time only when the first rendering of the text fell short of what it states
 */
export function fetchResources(text: string): Optional<Promise<void>> {

	const pending = [
		...languages(text).map(name => once(name, () => grammar(name))),
		...Shortcode.test(text) ? [once(Emoji, table)] : []
	].filter(load => load !== undefined);

	return pending.length === 0 ? undefined : Promise.all(pending).then(() => undefined);

}


/**
 * Reads a Markdown text as the document it describes.
 *
 * @param text The Markdown text to read, front matter included
 *
 * @returns The document `text` describes, ready to be rendered as it stands
 */
export function transform(text: string): Tree {
	return pipeline.runSync(pipeline.parse(text));
}


/**
 * Reads the values a Markdown text declares in its front matter.
 *
 * @param text The Markdown text to read, front matter included
 *
 * @returns An immutable {@link Meta} of the values `text` declares in its YAML front matter, empty if it declares none
 */
export function frontmatter(text: string): Meta {

	const yaml = pipeline.parse(text).children.find(node => node.type === "yaml");

	return immutable(Object.fromEntries(Array.from(
		yaml?.value.matchAll(Declaration) ?? [],
		([, key, value]) => [key, value]
	)));

}


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Reads the GitHub Flavored Markdown a text states, its tables, task lists, footnotes and autolinks included.
 *
 * Only the reading of it is wired. `remark-gfm` wires the writing of Markdown alongside, which a document never does,
 * and charges every consumer for a serialiser that no part of this package ever reaches.
 */
function remarkGFM(this: Processor): undefined {

	// ;(mutation) unified plugins declare their extensions by adding to the data of the processor they run on

	const data = this.data();

	data.micromarkExtensions = [...data.micromarkExtensions ?? [], gfm()];
	data.fromMarkdownExtensions = [...data.fromMarkdownExtensions ?? [], gfmFromMarkdown()];

}

/**
 * Replaces the shortcodes of a document with the emoji they name, once the table has been fetched. A shortcode met
 * before it arrives, and one the table does not name, both stay as the text states them.
 */
function remarkEmoji(): (tree: Root) => void {
	return (tree: Root) => {

		// ;(mutation) unified transformers edit the tree they are handed in place

		if ( shortcodes.size > 0 ) {
			findAndReplace(tree, [
				new RegExp(Shortcode.source, "g"),
				(_: string, name: string) => shortcodes.get(name) ?? false
			]);
		}

	};
}

/**
 * Strips fenced code of surrounding blank lines and halves its indentation, so code pasted from a source file
 * reads at the width of the document rather than at the width of the editor it was copied from.
 */
function remarkCode() {
	return (tree: Root) => visit(tree, "code", node => {

		// ;(mutation) unified transformers edit the tree they are handed in place

		node.value = node.value
			.replace(/^\s+|\s+$/g, "")
			.replace(/^[ \t]+/mg, indent => indent.replace(/ {4}|\t/g, "  "));

	});
}

/**
 * Marks the code blocks of a document with the token classes a stylesheet colours, for every language whose grammar
 * is already in place. Code in any other language stays exactly as the text states it, so a reader always meets the
 * code itself, coloured wherever a grammar has already arrived and plain everywhere else.
 */
function rehypeHighlights(): (tree: Tree) => void {
	return (tree: Tree) => visit(tree, "element", node => {

		const name = node.tagName === "code" ? resolved(stated(node)) : undefined;

		// ;(mutation) unified transformers edit the tree they are handed in place

		if ( name !== undefined && lowlight.registered(name) ) {

			node.properties = { ...node.properties, className: [...classes(node), "hljs"] };
			node.children = lowlight.highlight(name, content(node.children)).children
				.filter((child): child is ElementContent => child.type !== "doctype");

		}

	});
}

/**
 * Titles GitHub alerts in sentence case, `Caution` rather than `CAUTION`, as GitHub itself renders them.
 */
function rehypeAlerts() {
	return (tree: Tree) => visit(tree, "element", node => {

		// ;(mutation) unified transformers edit the tree they are handed in place

		if ( classes(node).includes("markdown-alert-title") ) {
			node.children = node.children.map(child => child.type === "text"
				? { ...child, value: child.value.replace(/\p{L}+/u, word => word[0]+word.slice(1).toLowerCase()) }
				: child
			);
		}

	});
}

/**
 * Drops links and sources naming an unsafe protocol, and rewrites those naming a Markdown file to the route serving
 * it, `guide.md` to `guide` and `index.md` to its folder, fragments preserved, so linked documents read as pages.
 */
function rehypeLinks() {
	return (tree: Tree) => visit(tree, "element", node => {

		// ;(mutation) unified transformers edit the tree they are handed in place

		node.properties = Object.fromEntries(Object.entries(node.properties).map(([name, value]) =>
			[name, (name === "href" || name === "src") && typeof value === "string" ? route(value) : value]
		));

	});
}

/**
 * Sizes images whose source ends with a percentage hint, `chart.png#50` to half the width of the block holding it,
 * dropping the hint from the source, so a text sets the relative size of a picture without resorting to raw HTML.
 */
function rehypeImages() {
	return (tree: Tree) => visit(tree, "element", node => {

		const { src, title, alt } = node.properties;
		const hint = node.tagName === "img" && typeof src === "string" ? WidthHint.exec(src) : null;

		// ;(mutation) unified transformers edit the tree they are handed in place

		if ( node.tagName === "img" ) {
			node.properties = {
				...node.properties,
				...hint === null ? {} : { src: hint[1], style: `--clay-markdown-width: ${hint[2]}%` },
				...alt ? {} : {
					alt: typeof title === "string" && title.trim() ? title.trim()
						: typeof src === "string" ? named(src) : ""
				}
			};
		}

	});
}

/**
 * Supplies what the rendered markup owes assistive technologies and keyboard users beyond what Markdown states: a
 * label for the checkbox of a task list item, the keyboard focus for a code block scrolling past the measure, and a
 * focus target for a heading a fragment lands on, reachable by script but kept out of the tab order.
 */
function rehypeAccess() {
	return (tree: Tree) => visit(tree, "element", node => {

		// ;(mutation) unified transformers edit the tree they are handed in place

		if ( node.tagName === "li" && classes(node).includes("task-list-item") ) {

			const label = text(node.children
				.filter(child => !(child.type === "element" && NestedList.test(child.tagName)))
			);

			node.children = node.children.map(child => child.type === "element" && child.tagName === "input"
				? { ...child, properties: { ...child.properties, ariaLabel: label } }
				: child
			);

		} else if ( node.tagName === "pre" ) {

			node.properties = { ...node.properties, tabIndex: 0 };

		} else if ( headingRank(node) !== undefined ) {

			node.properties = { ...node.properties, tabIndex: -1 };

		}

	});
}


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Lists the grammars a text calls for, each under the name it is loaded as, with every language named more than once
 * listed a single time. A language the catalogue does not colour is left out, so no load is taken on for it.
 */
function languages(text: string): readonly string[] {
	return unique(Array.from(text.matchAll(Fence), ([, language]) => resolved(language))
		.filter(name => name !== undefined)
	);
}

/**
 * Resolves a language a text states to the name its grammar is loaded under, taking the language itself or the one
 * it is an alias of. Returns `undefined` if the catalogue colours no such language.
 */
function resolved(language: Optional<string>): Optional<string> {
	return language === undefined ? undefined : names.get(language.toLowerCase());
}

/**
 * Takes a load on once. Returns the load already under way for `key` if there is one, and `undefined` if it has
 * already settled, so that a caller waits only on what is still outstanding and never fetches a resource twice.
 */
function once(key: string, load: () => Promise<void>): Optional<Promise<void>> {

	// ;(mutation) the loads are a cache shared by every document on the page, so each resource is fetched once

	return settled.has(key) ? undefined : loads.get(key) ?? recorded(key, load().finally(() => {
		settled.add(key);
	}));

}

/**
 * Keeps a load under its key, so that the documents asking for it later join the one already under way.
 */
function recorded(key: string, load: Promise<void>): Promise<void> {

	loads.set(key, load);

	return load;

}

/**
 * Brings in a grammar. A grammar that cannot be reached leaves the documents naming it uncoloured.
 */
function grammar(name: string): Promise<void> {

	const [, load] = Grammars[name];

	return load().then(({ default: language }) => {
		lowlight.register(name, language);
	}, () => undefined);

}

/**
 * Brings in the table naming the emoji. A table that cannot be reached leaves the shortcodes as the texts state them.
 */
function table(): Promise<void> {
	return import("gemoji").then(({ nameToEmoji }) => {

		// ;(mutation) the table is a cache shared by every document on the page, filled once it is in hand

		Object.entries(nameToEmoji).forEach(([name, emoji]) => shortcodes.set(name, emoji));

	}, () => undefined);
}

/**
 * Reads the language a code element is classed with, `undefined` for one classed with none.
 */
function stated(node: Element): Optional<string> {
	return classes(node).map(name => Language.exec(name)?.[1]).find(language => language !== undefined);
}

/**
 * Lists the classes of an element, stated either as an array or, by plugins setting them directly, as a string.
 */
function classes(node: Element): readonly string[] {

	const className: unknown = node.properties.className;

	return Array.isArray(className) ? className.map(String)
		: typeof className === "string" ? className.split(/\s+/)
			: [];

}

/**
 * Rewrites a link or a source naming a Markdown file to the route serving it, dropping one naming an unsafe protocol.
 */
function route(url: string): string {

	const protocol = /^([^:/?#]*):/.exec(url)?.[1];

	return protocol === undefined || SafeProtocol.test(protocol)
		? url.replace(/(?<=^|\/)([-\w]+)\.md(?=#|$)/, (_match, name: string) => name === "index" ? "" : name)
		: "";

}

/**
 * Turns the file name an image source ends with into words, dropping its folders, extension, query and fragment.
 */
function named(src: string): string {

	const file = src.replace(/[?#].*$/, "").split("/").at(-1) ?? "";
	const stem = file.replace(/\.[^.]*$/, "");

	return decoded(stem).replace(/[-_\s]+/g, " ").trim();

}

/**
 * Decodes a URI component, keeping it as written where it is not well formed.
 */
function decoded(component: string): string {
	try {
		return decodeURIComponent(component);
	} catch {
		return component;
	}
}

/**
 * Reads the text a run of nodes shows, its whitespace collapsed.
 */
function text(nodes: readonly RootContent[]): string {
	return content(nodes).replace(/\s+/g, " ").trim();
}

/**
 * Reads the text a run of nodes shows, exactly as they state it.
 */
function content(nodes: readonly RootContent[]): string {
	return nodes.map(node => node.type === "text" ? node.value
		: node.type === "element" ? content(node.children)
			: ""
	).join("");
}
