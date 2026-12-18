# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres
to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> [!NOTE]
> Packages published under the `@grafctory` scope from version 0.4.1; earlier versions were published under `@metreeca`.

## [Unreleased](https://github.com/grafctory/clay/compare/v0.10.0...HEAD)

### Changed

- Every package declares npm 11.5.1 or later in `engines`, next to Node.js 22.22.0, matching the npm release the
  packages are built and published with

### Fixed

- `@grafctory/clay-markdown` declares `@types/hast` among its dependencies, so the `hast` types its published
  declarations name resolve in a consumer project without a manual install

## [0.10.0](https://github.com/grafctory/clay/compare/v0.9.0...v0.10.0) - 2026-12-17

### Changed

- **Breaking**: Upgrade `@grafctory/core` to `^0.16.0` and `@grafctory/http` to `^0.10.0`; projects using Core or HTTP
  alongside these packages raise their own dependencies to match, so that every package shares a single copy of each

### Fixed

- `Routes` mounts its views afresh when a link, a navigator call or a move through the browser history leads back
  to the address a query replaced in place had left, so a link can clear the state a view records in the location
  ([#22](https://github.com/grafctory/clay/issues/22))

## [0.9.0](https://github.com/grafctory/clay/compare/v0.8.0...v0.9.0) - 2026-12-04

### Changed

- **Breaking**: Upgrade `@grafctory/core` to `^0.15.0` and `@grafctory/http` to `^0.9.0`; projects using Core or HTTP
  alongside these packages raise their own dependencies to match, so that every package shares a single copy of each

## [0.8.0](https://github.com/grafctory/clay/compare/v0.7.0...v0.8.0) - 2026-12-03

### Changed

- **Breaking**: Upgrade `@grafctory/http` to `^0.8.0`; projects using it alongside these packages raise their own
  range as well, so that it is shared as a single copy

## [0.7.0](https://github.com/grafctory/clay/compare/v0.6.0...v0.7.0) - 2026-12-02

### Changed

- **Breaking**: `@grafctory/clay` - upgrade `@grafctory/http` to `^0.7.0`; projects using it alongside this package
  raise their own range to match, so a single copy is shared

- **Breaking**: `@grafctory/clay/fetch` - the shared client answers an exchange that fails without a response as an
  RFC 9209 intermediary would, rather than with a network error. The response carries a status such as `502` for a
  refused connection or `504` for a timeout. Its `Proxy-Status` field names the error type. An exchange the caller
  aborts rejects with an `AbortError`, as the platform `fetch` does. To migrate, replace checks for
  `status === NetworkError` with checks on the status range or on the `Proxy-Status` field. Handle aborted exchanges in
  a `catch` on the call

- **Breaking**: `@grafctory/clay/asset` - `useAsset()` states the status of the failure response, such as `502`, where
  no server answered, rather than `NetworkError`. It still states `NetworkError` outside any `Fetch` context. To
  migrate, treat any status outside the `2xx` range as a failure rather than testing for `NetworkError`

## [0.6.0](https://github.com/grafctory/clay/compare/v0.5.0...v0.6.0) - 2026-11-30

### Changed

- `@grafctory/clay-markdown` - the document is rendered by the component the package itself exports, rather than by one
  reached through a `markdown` subpath, so a package carrying a single capability is imported by its own name

- `@grafctory/clay-markdown` - the package declares `@grafctory/clay` among its peer dependencies, which an app
  rendering Markdown already installs for the widgets a document is drawn with, so the package now states the install
  it asks for rather than leaving it to be inherited from the widgets it is built on

- `@grafctory/clay-widgets/tag` - the widget marking an item with a short classifying value is named after that role
  rather than after the shape it is drawn in, so `Tag` replaces `Pill` on the `tag` subpath, rendering `clay-tag` and
  reading its colour from the `--clay-tag-color` property rather than from `--clay-pill-color`

- `@grafctory/clay-widgets/tag` - a tag keeps to a single line and cuts a label outrunning its room short with an
  ellipsis inside the outline, rather than wrapping it across lines. A tag therefore never grows taller than the line it
  sits in, and a container holding its content to one line can no longer clip a label mid-glyph. The new
  `--clay-tag-max-width` knob caps how wide a tag grows, at 15em of the tag's own text by default, so the cap holds the
  same wording at any text size. A label cut short on screen still reaches assistive technologies in full, since the
  ellipsis is drawn rather than written into the label, which a consumer passes whole

- `@grafctory/clay-widgets/tag` - the two quieter looks swap, so a `subtle` tag now marks its label with a dot and a
  `normal` one sets its label in the colour over a tint of it. A consumer relying on either look gets the other one and
  has to swap the two values back to keep the drawing it had. The dot shows the colour exactly as it was handed over
  and stays visible against the page in both schemes, so a brand identity fixing the colour is honoured by the `subtle`
  look. A `normal` tag carries the colour only as far as the label stays legible on its own tint, darkening or
  lightening a colour close to the page until it reads, which holds the label above 5.5:1 whatever the consumer passes

- `@grafctory/clay-widgets` - the widgets read `@grafctory/skin` 0.4, whose `data-clipped` attribute they cut text
  short with, so an app installs that line beside them

### Fixed

- `@grafctory/clay-widgets/infobox` - a value listing items cuts each item short with an ellipsis where it outruns the
  column, rather than slicing it mid-glyph at the edge with nothing to show that the value goes on. A value holding a
  single item is the one a reader met this on most often, since it reads as a plain value yet was cut as a list

- `@grafctory/clay-widgets/link` - a link carrying wording alone is laid out as the text it is, so a narrow box cuts
  the line it stands in once, the wording and whatever follows it alike. The link used to be laid out as a box
  instead, which a box cutting its content short could only slice mid-glyph, since there was no text of its own there
  to end in an ellipsis. A link leading its wording with a glyph is unchanged, and goes on cutting its own wording
  short so that the glyph beside the words is left whole

- `@grafctory/clay-widgets/card` - a badge wider than the image beside it takes the room it needs from the title,
  rather than being cut short at the width of the picture, so a count or a classification reaches a reader whole. The
  description and the image keep their edges while it does, so a reader still runs an eye down a run of cards against
  one edge. A long badge is cut short with an ellipsis only once the side column reaches the cap set by the
  `--clay-card-side-max-width` knob, which holds it to a share of a narrow card and is unchanged

- `@grafctory/clay-markdown` - a document costs a reader only the grammars for the languages its code blocks
  name and, where its text carries a shortcode, the table naming the emoji, each fetched as a text calls for it. The
  Markdown stack of a built page drops by about 190 kB minified, 60 kB gzipped, so a page rendering Markdown no longer
  pushes its entry chunk past the 500 kB a bundler warns at. Code and shortcodes met for the first time show as the
  text states them until what they call for arrives, and in full from the next document on

## [0.5.0](https://github.com/grafctory/clay/compare/v0.4.1...v0.5.0) - 2026-11-26

### Added

- `@grafctory/clay-widgets/card` - the `--clay-card-image-ratio` knob retunes the side column of a card given a number
  of lines to the proportions of its pictures, landscape by default, so square or portrait pictures fill it as well
- `@grafctory/clay-widgets/input` - the `autocomplete` prop declares the purpose of the value, such as an email address,
  so the browser offers the data it keeps for it and a field asking readers about themselves meets WCAG SC 1.3.5
- `@grafctory/clay-widgets/select` - the `autocomplete` prop declares the purpose of the value, such as a country, so
  the browser picks the option it keeps for it and a menu asking readers about themselves meets WCAG SC 1.3.5
- `@grafctory/clay-widgets/textarea` - the `autocomplete` prop declares the purpose of the value, such as a postal
  address, so the browser offers the data it keeps and a field asking readers about themselves meets WCAG SC 1.3.5

### Changed

- READMEs introduce the packages as part of the Grafctory framework, and bug reports by email go to `info@grafctory.dev`

### Fixed

- `@grafctory/clay-widgets/card` - a card given a number of lines and an image keeps the width of its side column while
  the picture loads, so the description no longer reflows, and a run of cards ends every description at the same edge
- `@grafctory/clay-widgets/image` - a floating image with a bounded width stands as a block in a narrow column, with
  the text resuming below it, so the text beside the picture is no longer squeezed to a word or two per line
- `@grafctory/clay-widgets/tool` - the shell bodies no longer add tab stops without a visible focus: the main column
  hands the focus a navigation lands on it to the main body, so the keys scroll the content at once
- `@grafctory/clay-widgets/tool` - the heading opening the main body on a narrow viewport keeps the head gutter above
  and below it, so it no longer sits flush against the content it names
- `@grafctory/clay-widgets/tool` - the content of a column body keeps its width as the body starts scrolling, so it no
  longer reflows where the platform shows a classic scrollbar, as Windows does by default
- `@grafctory/clay/router` - a `main` landmark taking the focus on a landing may pass it on to an element within itself,
  such as the box scrolling its content, without the router clearing it

## [0.4.1](https://github.com/grafctory/clay/compare/v0.4.0...v0.4.1) - 2026-11-24

### Changed

- Maintenance release with no change to the published API or behaviour

## [0.4.0](https://github.com/grafctory/clay/compare/v0.3.0...v0.4.0) - 2026-11-20

### Added

- `@metreeca/clay/router` - going back or forward through the browser history returns the window and every box with
  a stable `id` in the `main` landmark to where the reader left them, waiting for content loaded after landing
- `@metreeca/clay-widgets/tool` - going back or forward through the history returns the main body where it was left
- `@metreeca/clay-widgets/tool` - a screen replacing its content without a landing, as a catalogue does on a change
  of filters, states it through `gist`, and the main body returns to its top, so the reader never lands mid-list
- `@metreeca/clay-widgets/icon` - a `Busy` role marks the app working on what the reader asked for, and the Tool shell
  turns it while waiting, so a waiting glyph no longer borrows the look of the `Reload` action

### Changed

- **Breaking**: `@metreeca/clay-widgets/tool` - a page shows a single Tool shell at a time, as the shell boxes now
  carry fixed ids; a page nesting a second shell, as a preview pane might, lays its content out without one instead

## [0.3.0](https://github.com/grafctory/clay/compare/v0.2.1...v0.3.0) - 2026-11-19

### Changed

- **Breaking**: `@metreeca/clay-widgets` takes `@metreeca/clay` as a peer dependency, so that an app installs a single
  copy of it and every widget reads the router, client and status the app sets up; apps declare `@metreeca/clay`
  among their own dependencies, as they already do to set up the contexts the widgets read

## [0.2.1](https://github.com/grafctory/clay/compare/v0.2.0...v0.2.1) - 2026-11-18

### Fixed

- `@metreeca/clay-widgets/icon` - glyphs keep their text-height sizing in production builds of consuming apps, where
  they were drawn at the 24px Lucide default because the bundler dropped the stylesheet sizing them to their text

## [0.2.0](https://github.com/grafctory/clay/compare/v0.1.0...v0.2.0) - 2026-11-18

### Added

- `@metreeca/clay/board` - a source posting a failure it caught may hand over the problem details alone, its message
  then worded from the problem just as a raised issue is, so posted and raised failures read alike to the user

### Changed

- `@metreeca/clay/board` - a problem with no usable explanation or summary is worded by its HTTP status or by an
  excerpt of its machine-readable details, rather than as a bare `Unexpected error`, giving the reader a clue to go on
- `@metreeca/clay-widgets/toasts` - a toast stack takes the pointer over the whole of its glass tray, rather than
  over its controls alone, so a click falling between its toasts no longer reaches the screen beneath the glass

### Fixed

- `@metreeca/clay-widgets/tool` - the shell follows the viewport across the two-column threshold without flooding the
  console with resize loop notices as the window is resized, keeping the error logs of an app free of spurious entries

## [0.1.0](https://github.com/grafctory/clay/releases/tag/v0.1.0) - 2026-11-17

Initial release of a minimalist UI toolkit for Preact apps: interfaces are composed in JSX from accessible widgets that
commit to no data model, their behaviour kept in `@metreeca/core` state objects tested without a DOM, and their looks
read from the `@metreeca/skin` token contract, so a branded app restyles every screen through the skin tokens alone.

- `@metreeca/clay` - app-wide services, from routing and fetching to status and storage, provided once, read via hooks
- `@metreeca/clay-widgets` - interface components, from controls and forms to layouts, app shells and notices
- `@metreeca/clay-markdown` - Markdown sources rendered as documents, with their table of contents and front matter
