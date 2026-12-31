// specs/plugins/plugin-repositories.md rule 6b in GuestFlow — a migration production has run is never renamed, reordered nor deleted: under another name it
// would run again. A new migration goes at the end, here too.
const test = require('node:test');
const assert = require('node:assert/strict');
const { MIGRATIONS } = require('../migrations');

const NAMES = [
  'gift_vouchers_tables_v1',
  'release_floor_v4_32_0',
  'gift_voucher_orders_payment_request_v1',
  'gift_voucher_back_closing_line_v1',
];

test('the migrations are the published ones, in order', () => {
  assert.deepEqual(MIGRATIONS.map((m) => m.name), NAMES);
});
