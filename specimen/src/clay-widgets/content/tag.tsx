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
 * Tag samples.
 *
 * @module
 */

import { Tag } from "@grafctory/clay-widgets/tag";


/**
 * Creates the tag section.
 *
 * Shows how far each look sets a tag apart from the content around it, what a colour adds to one whether it follows
 * the page or holds to a brand, and how a label outrunning the room the tag has is cut short.
 *
 * @returns The tag section
 */
export function Tags() {
	return <>

		<p>A tag sets a short value classifying an item in a rounded outline, inline with the text around it, so a
			reader picks it out rather than reading it out of the running text.</p>

		<p>
			A subtle tag <Tag look="subtle">Draft</Tag> recedes, a normal tag <Tag>Draft</Tag> sits level with
			the content around it, and a strong tag <Tag look="strong">Draft</Tag> stands out among the items it marks.
		</p>

		<p>A colour codes the tag with a dot, a coloured label or a fill as the look decides, so tags sharing a value
			are matched at a glance; the label still says what the colour stands for.</p>

		<p>
			<Tag look="subtle" color="var(--skin--color-series-1)">Physics</Tag>{" "}
			<Tag look="subtle" color="var(--skin--color-series-2)">History</Tag>{" "}
			<Tag look="subtle" color="var(--skin--color-series-3)">Law</Tag>
		</p>

		<p>
			<Tag color="var(--skin--color-series-1)">Physics</Tag>{" "}
			<Tag color="var(--skin--color-series-2)">History</Tag>{" "}
			<Tag color="var(--skin--color-series-3)">Law</Tag>
		</p>

		<p>
			<Tag look="strong" color="var(--skin--color-series-1)">Physics</Tag>{" "}
			<Tag look="strong" color="var(--skin--color-series-2)">History</Tag>{" "}
			<Tag look="strong" color="var(--skin--color-series-3)">Law</Tag>
		</p>

		<p>A subtle tag shows a colour fixed to a brand identity as it stands, and its dot stays visible in both
			schemes, so the same tag reads alike on a light page and on a dark one.</p>

		<p>
			<Tag look="subtle" color="#153142">Archive</Tag>{" "}
			<Tag look="subtle" color="#004A43">Library</Tag>{" "}
			<Tag look="subtle" color="#A6223C">Museum</Tag>
		</p>

		<p>A normal tag carries the same colours only as far as the label stays legible on its own tint, so a colour
			close to the page is darkened or lightened until it reads.</p>

		<p>
			<Tag color="#153142">Archive</Tag>{" "}
			<Tag color="#004A43">Library</Tag>{" "}
			<Tag color="#A6223C">Museum</Tag>
		</p>

		<p>A label outrunning its room is cut short with an ellipsis, so the outline closes around it whatever the
			wording.</p>

		<div style={{ maxWidth: "10em" }}>
			<Tag>Comparative Constitutional Law</Tag>
		</div>

	</>;
}
