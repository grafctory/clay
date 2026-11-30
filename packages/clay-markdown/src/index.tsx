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
 * Preact Markdown documents.
 *
 * Offers a Markdown text as the document it describes, its outline as links into that document, or the values its
 * front matter declares, so a page built from Markdown sources needs no rendering pipeline of its own.
 *
 * @module index
 */

import { useModel } from "@grafctory/clay/model";
import { TOC, type TOCEntry } from "@grafctory/clay-widgets/toc";
import { assert } from "@grafctory/core";
import type { Element, Root as Tree } from "hast";
import { headingRank } from "hast-util-heading-rank";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { type ComponentChildren, createElement } from "preact";
import { useEffect, useMemo } from "preact/hooks";
import { Fragment, jsx, jsxs } from "preact/jsx-runtime";

import { createResources, fetchResources, frontmatter, type Meta, transform } from "./index.core.js";
import "./index.css";

export type { Meta };


/**
 * The deepest heading level Markdown offers.
 */
const Depth = 6;


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Creates a Markdown document.
 *
 * Renders a Markdown text in one of three ways, as `meta` selects:
 *
 * - **document**, the default: the text in full, with GitHub Flavored Markdown tables, task lists and footnotes,
 *   GitHub alerts (`> [!NOTE]`), emoji shortcodes, fenced code highlighted by language and stripped of surrounding
 *   blank lines, and headings carrying the ids GitHub would give them, so links into the document resolve
 * - **table of contents**: the headings of the outline, at every level or down to the level `meta` names, as a
 *   navigation landmark of nested lists linking each to the matching heading. It is set as the design system sets any
 *   outline, so it reads as quiet navigation beside the document, and is left out for a text without headings. While
 *   the document is on the page, the entry of the heading at the top of the viewport is marked as the current location
 *   and followed as the reader scrolls, so the outline shows where they stand; no entry is marked while the first
 *   heading is below the view. Each entry keeps its heading to one line, ending it with an ellipsis if it is too wide
 * - **front matter**: the values the YAML front matter declares, the text itself left unrendered
 *
 * A document is shown as soon as its text is in hand, with any code and shortcodes exactly as the text states them,
 * and shown again the moment the colouring of a language or the table naming the shortcodes arrives. Each of those is
 * downloaded only once a text a reader opens calls for it, and never again, so every document after the first shows
 * them in full straight away. Data that cannot be reached leaves the text as written, so a reader always meets the
 * code and the words themselves whatever the network between them and the page does.
 *
 * Code is coloured in the languages highlight.js curates as common and in the configuration formats a technical text
 * fences, and code in any other language reads exactly as the text states it, with no grammar fetched for it.
 *
 * Links to Markdown files are rewritten to the route serving them, `guide.md` to `guide` and `index.md` to the folder
 * holding it, fragments preserved, so a set of documents linking each other by file name reads as a set of pages.
 * Links and sources whose protocol is unsafe are dropped, and raw HTML in the text is never rendered.
 *
 * A document reads the same to every reader. An image the text gives no alt text is described by its title, or by its
 * file name where it has none, so it is never skipped as decoration; the checkbox of a task list item is labelled by
 * the text of its item; a code block takes the keyboard focus, so a reader scrolls code running past the measure
 * without a pointer; and the heading of the footnotes is left to assistive technologies, as GitHub leaves it.
 *
 * A document scrolls the heading named by the location fragment into view as it renders and whenever the fragment
 * changes, and moves the focus to it, so a link into the document lands on its target once the text is in place and
 * keyboard and screen reader users carry on reading from there, rather than from where they followed the link.
 *
 * @param options The widget configuration
 *
 * @returns The rendered document, outline or front matter value
 *
 * @throws {@link !TypeError TypeError} If `meta` names a table of contents depth that is not an integer between 1 and 6
 */
export function Markdown({

	meta,
	name,

	children

}: {

	/**
	 * The part of the text to render; the full document if omitted.
	 *
	 * - `"toc"`: the table of contents, listing every heading level
	 * - `"toc-{depth}"`: the table of contents, listing the heading levels from 1 to `depth`, at most 6
	 * - a front matter key: the value the text declares for that key, or nothing if it declares none
	 * - a function: the content it builds from the front matter values
	 *
	 * Only the full document scrolls to the heading named by the location fragment.
	 *
	 * @throws {@link !TypeError TypeError} If `depth` is not an integer between 1 and 6
	 */
	meta?: "toc" | `toc-${number}` | string | ((meta: Meta) => ComponentChildren)

	/**
	 * The accessible name of the table of contents, such as `Contents`, telling it apart from other navigation
	 * landmarks on the page, such as the site navigation around a document; unnamed if omitted, ignored in other modes.
	 */
	name?: string


	/**
	 * The Markdown text, front matter included.
	 */
	children: string

}): ComponentChildren {

	const { loads, loaded } = useModel(createResources);

	/*
	 * The grammars colouring the code of a text and the table reading its shortcodes are fetched only for the texts
	 * naming them, so a document is rendered as soon as its text is in hand and again once they have arrived.
	 */

	useEffect(() => {

		void fetchResources(children)?.then(loaded);

	}, [children]);

	/*
	 * The heading a link points to exists only once the text is rendered, so landing on it waits for the render,
	 * and a fragment changing later never reloads the page, so it is followed on the window.
	 */

	useEffect(() => {

		if ( meta === undefined ) { scroll(); }

	}, [meta, children]);

	useEffect(() => {

		if ( meta === undefined ) {

			window.addEventListener("hashchange", scroll);

			return () => window.removeEventListener("hashchange", scroll);

		} else {

			return undefined;

		}

	}, [meta]);

	return useMemo(() => meta === undefined ? createElement("clay-markdown", {}, render(transform(children)))
			: typeof meta === "function" ? meta(frontmatter(children))
				: meta === "toc" || meta.startsWith("toc-") ? outline(transform(children), depth(meta), name)
					: frontmatter(children)[meta]
		, [meta, children, name, loads]);

}


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * A section of the table of contents: its heading and the sections it introduces.
 */
interface Section {

	readonly heading: Element
	readonly nested: readonly Section[]

}


function scroll(): void {

	const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));

	target?.scrollIntoView();
	target?.focus({ preventScroll: true });

}


/**
 * Reads the depth of the outline a `toc` or `toc-{depth}` selector asks for, taking the deepest level Markdown
 * offers where the selector names none, so a plain `toc` lists the whole outline.
 *
 * @throws {@link !TypeError TypeError} If the depth is not a heading level
 */
function depth(meta: string): number {
	return meta === "toc" ? Depth : assert(
		Number(meta.slice("toc-".length)),
		value => Number.isInteger(value) && value >= 1 && value <= Depth,
		`illegal table of contents depth <${meta}>`
	);
}

/**
 * Reduces a document to its table of contents, with one entry for each heading down to `depth`. Each entry links to its
 * heading and lists the entries of the headings it introduces, so the outline mirrors the nesting of the document.
 *
 * The ids are left to the document, so an outline shown beside it adds no duplicate ids to the page.
 */
function outline(tree: Tree, depth: number, name: string | undefined): ComponentChildren {

	const sections = nest(headings(tree), depth);

	return sections.length > 0 ? <TOC name={name} entries={contents(sections)}/> : null;

}

function headings(tree: Tree): readonly Element[] {
	return tree.children.filter((node): node is Element => headingRank(node) !== undefined);
}

/**
 * Groups headings into nested sections, down to `depth`.
 *
 * A section holds the headings that follow its own, up to the next heading of the same or a higher level. Headings
 * below `depth` are left out of the outline rather than hidden in it, so the page carries no entries for them.
 */
function nest(headings: readonly Element[], depth: number, level: number = 1): readonly Section[] {

	const [heading, ...rest] = headings;

	if ( heading === undefined ) {

		return [];

	} else {

		const closing = boundary(heading, rest);

		return [
			{ heading, nested: level < depth ? nest(rest.slice(0, closing), depth, level+1) : [] },
			...nest(rest.slice(closing), depth, level)
		];

	}

}

/**
 * Turns sections into the entries of a table of contents, each linking to its heading by the id the document gives it.
 */
function contents(sections: readonly Section[]): readonly TOCEntry[] {
	return sections.map(({ heading, nested }) => ({
		label: render({ type: "root", children: heading.children }),
		href: `#${String(heading.properties.id)}`,
		entries: contents(nested)
	}));
}

/**
 * Locates the first heading closing the section a heading opens, the length of the headings if none does.
 */
function boundary(heading: Element, rest: readonly Element[]): number {

	const index = rest.findIndex(next => rank(next) <= rank(heading));

	return index < 0 ? rest.length : index;

}

function rank(heading: Element): number {
	return headingRank(heading) ?? 0;
}

function render(tree: Tree): ComponentChildren {
	return toJsxRuntime(tree, { Fragment, jsx, jsxs, elementAttributeNameCase: "html", stylePropertyNameCase: "css" });
}
