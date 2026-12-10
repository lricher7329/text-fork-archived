/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { describe, expect, test } from 'vitest'
import { withFinalNewline } from '../../extensions/Markdown.ts'
import { markdownThroughEditor, markdownThroughEditorHtml } from '../testHelpers/markdown.js'

// Whitespace moved outside a mark must not take the rest of a multi-line text node with it.
describe('Text wrapped across lines inside a mark keeps all its words', () => {
	test('bold in a block quote', () => {
		const md = '> deferred — **`feature_extract` does not\n> read it.** The production pipeline'
		const out = markdownThroughEditor(md)
		expect(out).toContain('read it.')
		expect(out).toContain('`feature_extract`')
	})

	test('bold in a paragraph', () => {
		const md = 'deferred — **`feature_extract` does not\nread it.** The production pipeline'
		expect(markdownThroughEditor(md)).toContain('read it.')
	})

	test('italic in a paragraph', () => {
		const md = 'deferred — *`feature_extract` does not\nread it.* The production pipeline'
		expect(markdownThroughEditor(md)).toContain('read it.')
	})

	test('strikethrough in a paragraph', () => {
		const md = 'deferred — ~~`feature_extract` does not\nread it.~~ The production pipeline'
		expect(markdownThroughEditor(md)).toContain('read it.')
	})

	test('leading whitespace before a line break', () => {
		const out = markdownThroughEditorHtml('<p>a <strong> b\nc</strong> d</p>')
		expect(out).toMatch(/b\nc/)
	})

	test('trailing whitespace before a line break', () => {
		const out = markdownThroughEditorHtml('<p>a <strong>b \nc </strong>d</p>')
		expect(out).toMatch(/b ?\nc/)
	})
})

describe('Marks around inline code survive a round trip', () => {
	test.each([
		['bold that starts with a code span', '**`main` is clean in this respect today**, measured by scanning.'],
		['bold with a code span in the middle', "**Record's `provision.py` adds only its own host rules**."],
		['bold that ends with a code span', '**Writing `canonical_signals` but not `cleaned_signals`.** Both are required.'],
		['emphasis', '*`main` is clean* today'],
		['strong', '**`main` is clean** today'],
		['strong and emphasis', '***`main` is clean*** today'],
		['strikethrough', '~~`main` is clean~~ today'],
		['strong around code only', 'see **`main`** today'],
		['link inside strong', '**see [`main`](https://example.org) today**'],
	])('%s', (_name, md) => {
		expect(markdownThroughEditor(md)).toBe(md)
	})

	test('code span in a table header cell', () => {
		const md = '| key | of them outside `t()`/`i18nKey` |\n|-----|-------------------------------|\n| a   | 1                             |'
		expect(markdownThroughEditor(md)).toContain('`t()`/`i18nKey`')
	})
})

describe('Saved Markdown files end with one newline', () => {
	test.each([
		['adds a missing newline', '# Title\n\nText', '# Title\n\nText\n'],
		['keeps a single newline', '# Title\n\nText\n', '# Title\n\nText\n'],
		['collapses several newlines', '# Title\n\nText\n\n\n', '# Title\n\nText\n'],
		['leaves an empty document empty', '', ''],
	])('%s', (_name, input, expected) => {
		expect(withFinalNewline(input)).toBe(expected)
	})

	test('a document saved through the editor keeps its final newline', () => {
		const md = '# Title\n\nSome text.\n'
		expect(withFinalNewline(markdownThroughEditor(md))).toBe(md)
	})
})
