/*
 * Copyright © 2020-2026 EC2U Alliance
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
 * Classifying tag.
 *
 * Marks an item with the short values it is classified by, such as a state, a category or a keyword, so a reader
 * scanning a list or a card picks them out at a glance rather than reading them out of the running text.
 *
 * @module tag
 */

import { type ComponentChildren, createElement } from "preact";
import "./tag.css";


/**
 * Creates a tag.
 *
 * Sets a short label in a rounded outline, inline with the content around it, so a value classifying an item stands
 * apart from the running text. A tag keeps to a single line, and a label outrunning the room it has is cut short with
 * an ellipsis inside the outline, so the wording is best kept to the word or two a reader takes in at a glance. The
 * `--clay-tag-max-width` knob caps how wide a tag grows, and the room around the tag caps it wherever that room is
 * narrower, so the same label is cut short sooner in a narrow column than in a paragraph.
 *
 * Assistive technologies meet the label alone, so the wording carries whatever the look and the colour suggest. A label
 * cut short on screen still reaches them in full, since the ellipsis is drawn rather than written into the label. A tag
 * adds no break of its own to the text read around it. Inside a link or a heading, a space or punctuation between tags
 * and the neighbouring text keeps the accessible name from running them together into a single word.
 *
 * @param options The widget configuration
 *
 * @returns The tag
 */
export function Tag({

	look,
	color,

	children

}: {

	/**
	 * How loud the tag appears among the items it marks; `normal` if omitted. A `subtle` tag recedes behind the
	 * content around it, while a `strong` one is filled so it stands out at a glance.
	 *
	 * The look is emphasis only, never a meaning: forced colours mode drops the dot, the coloured label and the fill.
	 */
	look?: "subtle" | "normal" | "strong"

	/**
	 * The CSS colour coding the tag, so tags sharing a value are matched at a glance; the page colours if omitted.
	 *
	 * A `subtle` tag marks its label with a dot in the colour exactly as handed over, and the dot stays visible
	 * against the page in both schemes whatever the colour is, so it is the look to reach for where a brand identity
	 * fixes the colour. A `normal` tag sets its label and outline in the colour over a tint of it, carrying it only
	 * as far as the label stays legible, so a colour close to the page is darkened or lightened until it reads.
	 *
	 * A `strong` tag fills the tag with the colour behind a label in the page colour, so the consumer picks a fill
	 * holding 4.5:1 against the page in both schemes, such as `light-dark(#06C, #4AF)`.
	 *
	 * The colour is never announced to assistive technologies, so it never codes a meaning the label leaves unsaid.
	 */
	color?: string

	/**
	 * The label set inside the tag.
	 */
	children?: ComponentChildren

}) {

	return createElement("clay-tag", {

		look,
		color,

		"data-clipped": true,

		// attr() can't yet portably read a colour

		style: color === undefined ? undefined : { "--clay-tag-color": color }

	}, children);

}
