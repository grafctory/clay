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
 * Summary card.
 *
 * Sums up an item in a single block: its title and badge over a description, beside an image standing for it. A list
 * of search results or related items then reads as a run of cards without a layout written for each entry.
 *
 * @module card
 */

import { type ComponentChildren, createElement } from "preact";
import { isContent } from "../index.js";
import "./card.css";


/**
 * Creates a summary card.
 *
 * Sets the title over the description in a main column, and the badge over the image in a side column at the end of the
 * card, sized to its content up to the cap set by the `--clay-card-side-max-width` knob. A description with no image
 * beneath the side column runs on under the badge. Consecutive cards are set apart, so a run of them reads as a list of
 * entries rather than as one block of text, with no layout written for each entry.
 *
 * Empty parts are left out, and a card left with none renders nothing, so a screen hands over whatever it knows about
 * an item without first checking what is missing. A part is empty when it is `undefined`, `null`, an empty string
 * or a boolean, as left by a conditional such as `label && <Link/>`; any other part is shown, `0` included.
 *
 * A card given a look sets its parts on a padded, rounded surface of its own, painting everything inside it as
 * standing on that surface, so a run of results reads as a deck of tiles rather than as a list of entries.
 *
 * A card given a number of lines cuts its description short with an ellipsis past them, and holds its image to the
 * same height. A run of cards then keeps its entries alike in height, with text and image ending together.
 *
 * A card given a number of lines and an image fixes the width of the picture, whatever its proportions. The
 * description keeps its width while the picture loads, and a run of cards ends every description at the same edge. The
 * picture is sized for a landscape shot up to the cap, and the `--clay-card-image-ratio` knob retunes it to other
 * proportions. A picture that does not match is scaled down to fit, and is never cropped. A badge wider than the
 * picture takes the room it needs from the title, so a count or a classification reaches a reader whole, and is cut
 * short with an ellipsis only once the badge and the picture together reach the cap.
 *
 * @param options The widget configuration
 *
 * @returns The card, or `null` if every part is empty
 */
export function Card({

	look,
	lines,

	title,
	badge,
	image,

	children

}: {

	/**
	 * The surface the card sets its parts on: sunk below the page (`subtle`), flat on the page colour (`normal`), or
	 * raised and edged by a border (`strong`); none if omitted, whatever the look of the area around the card.
	 */
	look?: "subtle" | "normal" | "strong"

	/**
	 * The most lines the description shows before it is cut short with an ellipsis. The image is held to the same
	 * height and to a fixed width. If omitted, the description shows in full, and the image keeps its own height in a
	 * side column as wide as the picture, so the edge the description ends at varies from card to card.
	 */
	lines?: number


	/**
	 * The title naming the item, at the top of the main column.
	 */
	title?: ComponentChildren

	/**
	 * The badge classifying the item, at the top of the side column across from the title: a line of text,
	 * {@link tag!Tag tags} or anything else kept to one line. A badge takes the room it needs from the title, and is
	 * cut short with an ellipsis only once the side column reaches the cap it is held to.
	 */
	badge?: ComponentChildren

	/**
	 * The image standing for the item, under the badge in the side column: a picture, captioned or not, as set by an
	 * {@link image!Image Image}, or an icon or initials, shown as given in the label colour of the badge.
	 */
	image?: ComponentChildren


	/**
	 * The description of the item, under the title in the main column.
	 */
	children?: ComponentChildren

}) {

	return [title, badge, image, children].some(isContent) ? createElement("clay-card", {
		look,
		lines,
		style: lines === undefined ? undefined : { "--clay-card-lines": lines } // attr() can't yet portably read a number
	}, <>

		{isContent(title) && <span>{title}</span>}
		{isContent(badge) && <span class="badge" data-clipped>{badge}</span>}

		{isContent(children) && <div>{children}</div>}

		{isContent(image) && <i>{image}</i>}

	</>) : null;

}
