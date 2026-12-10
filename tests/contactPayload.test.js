import test from 'node:test'
import assert from 'node:assert/strict'
import { contactPayload } from '../client/src/contactPayload.js'
const form = { firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com', phone: '555-0100', message: 'Hello' }
test('Contact page maps firstName and lastName to API fields', () => {
  assert.deepEqual(contactPayload(form), { firstname: 'Jane', lastname: 'Doe', email: 'jane@example.com', phone: '555-0100', message: 'Hello' })
})
test('Contact page trims whitespace before submission', () => {
  assert.deepEqual(contactPayload({firstName:' Jane ',lastName:' Doe ',email:' jane@example.com ',phone:' 555-0100 ',message:' Hello '}), contactPayload(form))
})
test('Contact page does not mutate form state', () => {
  const input = Object.freeze({...form, firstName:' Jane '})
  contactPayload(input)
  assert.equal(input.firstName, ' Jane ')
})
test('Contact page preserves empty optional values', () => {
  assert.deepEqual(contactPayload({...form,phone:'',message:''}), {...contactPayload(form),phone:'',message:''})
})
