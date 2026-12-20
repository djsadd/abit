import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PREROLL_KEY, shouldPlayPreroll } from './preroll.ts'

const gate = (pathname: string, search: string, seen: boolean, reducedMotion: boolean) =>
  shouldPlayPreroll({ pathname, search, seen, reducedMotion })

test('plays on the first visit to the site', () => {
  assert.equal(gate('/', '', false, false), true)
})

test('does not replay after it was seen in this session', () => {
  assert.equal(gate('/', '', true, false), false)
})

test('?intro forces a replay', () => {
  assert.equal(gate('/', '?intro', true, false), true)
  assert.equal(gate('/', '?lang=kk&intro=1', true, false), true)
})

test('never plays in the admin', () => {
  assert.equal(gate('/admin', '', false, false), false)
  assert.equal(gate('/admin', '?intro', false, false), false)
})

test('never plays when the system asks for reduced motion', () => {
  assert.equal(gate('/', '?intro', false, true), false)
})

test('plays once on a deep link', () => {
  assert.equal(gate('/program/bachelor/it', '', false, false), true)
})

test('uses a stable session key', () => {
  assert.equal(PREROLL_KEY, 'tau-preroll')
})
