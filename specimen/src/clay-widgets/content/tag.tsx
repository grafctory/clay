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
 * Shows tags in each look, first in the page colours and then coded by series colours, and one cut short by its room.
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

		<p>A colour codes the tag with a dot, a tint or a fill as the look decides, so tags sharing a value are
			matched at a glance; the label still says what the colour stands for.</p>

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

		<p>A label outrunning its room is cut short with an ellipsis, so the outline closes around it whatever the
			wording.</p>

		<div style={{ maxWidth: "10em" }}>
			<Tag>Comparative Constitutional Law</Tag>
		</div>

	</>;
}
