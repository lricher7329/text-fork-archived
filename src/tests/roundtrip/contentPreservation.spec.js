/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { describe, expect, test } from 'vitest'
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
