import test from 'node:test'
import assert from 'node:assert/strict'
import { pickSubagentProvider } from '../index.js'

const registry = names => name => (names.includes(name) ? { name } : undefined)

test('the first registered provider wins', () => {
  assert.equal(pickSubagentProvider(registry(['spawn', 'fork']), ['spawn', 'fork']), 'spawn')
})

test('a missing default falls through to the next candidate', () => {
  assert.equal(pickSubagentProvider(registry(['fork']), ['spawn', 'fork']), 'fork')
})

test('no registered provider yields an empty name, not an exception', () => {
  assert.equal(pickSubagentProvider(registry([]), ['spawn', 'fork']), '')
})

test('a provider lookup that throws does not break delegation', () => {
  const getProvider = name => {
    if (name === 'spawn') throw new Error('provider registry exploded')
    return { name }
  }
  assert.equal(pickSubagentProvider(getProvider, ['spawn', 'fork']), 'fork')
})

test('blank candidates are skipped', () => {
  assert.equal(pickSubagentProvider(registry(['spawn']), ['', undefined, 'spawn']), 'spawn')
})
