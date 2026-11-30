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

import { type JSX, render } from "preact";
import { describe, expect, it } from "vitest";
import { Tag } from "./tag.js";


describe("Tag", () => {

	const tag = (element: JSX.Element): HTMLElement => {

		const container = document.createElement("div");

		render(element, container);

		const child = container.firstElementChild;

		if ( !(child instanceof HTMLElement) ) {
			throw new Error("missing tag element");
		}

		return child;

	};


	describe("label", () => {

		it("sets the label inside the tag", async () => {

			const element = tag(<Tag><em>Draft</em></Tag>);

			expect(element.tagName.toLowerCase()).toBe("clay-tag");
			expect(element.innerHTML).toBe("<em>Draft</em>");

		});

	});

	describe("look", () => {

		it("states the look given", async () => {

			expect(tag(<Tag look="subtle">Draft</Tag>).getAttribute("look")).toBe("subtle");
			expect(tag(<Tag look="strong">Draft</Tag>).getAttribute("look")).toBe("strong");

		});

		it("states no look when omitted", async () => {

			expect(tag(<Tag>Draft</Tag>).hasAttribute("look")).toBe(false);

		});

	});

	describe("color", () => {

		it("hands the colour given to the stylesheet", async () => {

			const element = tag(<Tag color="teal">Draft</Tag>);

			expect(element.getAttribute("color")).toBe("teal");
			expect(element.style.getPropertyValue("--clay-tag-color")).toBe("teal");

		});

		it("states no colour when omitted", async () => {

			const element = tag(<Tag>Draft</Tag>);

			expect(element.hasAttribute("color")).toBe(false);
			expect(element.hasAttribute("style")).toBe(false);

		});

	});

});
