const assert = require('assert');
const { mockComplete } = require('../src/promptsmith.js');

function run() {
  const out = mockComplete('Test prompt for unit test');
  assert.ok(typeof out === 'string' && out.length > 0, 'mockComplete should return non-empty string');
  assert.ok(out.includes('mock'), 'mock output should be tagged as mock');
  console.log('✔ promptsmith tests passed');
}

run();
