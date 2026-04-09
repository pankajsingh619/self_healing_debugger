import assert from 'node:assert/strict';
import { analyze } from '../src/analyzer/index.mjs';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (e) {
    console.error(`  ✗ ${name}: ${e.message}`);
    failed++;
  }
}

// ── JavaScript ──────────────────────────────────────────────────────────────
console.log('\nJavaScript:');

test('detects off-by-one (i <= arr.length)', () => {
  const r = analyze('for (let i = 0; i <= arr.length; i++) { console.log(arr[i]); }', 'javascript');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'high'), 'expected high severity issue');
});

test('detects loose equality (==)', () => {
  const r = analyze('if (x == null) { return; }', 'javascript');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'medium'), 'expected medium severity issue');
});

test('detects var usage', () => {
  const r = analyze('var total = 0;', 'javascript');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'low'), 'expected low severity issue');
});

test('clean JS returns no issues', () => {
  const r = analyze('const x = 5;\nfor (let i = 0; i < arr.length; i++) {}', 'javascript');
  assert.equal(r.hasIssues, false);
});

test('fixedCode replaces <= with < in loop', () => {
  const r = analyze('for (let i = 0; i <= arr.length; i++) {}', 'javascript');
  assert.ok(r.fixedCode.includes('i < arr.length'), `expected fix, got: ${r.fixedCode}`);
});

// ── Python ───────────────────────────────────────────────────────────────────
console.log('\nPython:');

test('detects division by len()', () => {
  const r = analyze('return total / len(numbers)', 'python');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'critical'), 'expected critical severity');
});

test('detects mutable default list argument', () => {
  const r = analyze('def foo(items=[]):', 'python');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'high'), 'expected high severity');
});

test('detects mutable default dict argument', () => {
  const r = analyze('def foo(data={}):', 'python');
  assert.equal(r.hasIssues, true);
});

test('detects bare except clause', () => {
  const r = analyze('except:', 'python');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'medium'), 'expected medium severity');
});

test('detects global variable usage', () => {
  const r = analyze('    global counter', 'python');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'low'), 'expected low severity');
});

test('clean Python returns no issues', () => {
  const r = analyze('def add(a, b):\n    return a + b', 'python');
  assert.equal(r.hasIssues, false);
});

// ── Java ──────────────────────────────────────────────────────────────────────
console.log('\nJava:');

test('detects division by literal zero', () => {
  const r = analyze('return a / 0;', 'java');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'critical'), 'expected critical severity');
});

test('detects empty catch block', () => {
  const r = analyze('} catch (Exception e) {}', 'java');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'high'), 'expected high severity');
});

test('detects array out-of-bounds access', () => {
  const r = analyze('System.out.println(arr[arr.length]);', 'java');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'high'), 'expected high severity');
});

test('fixedCode corrects arr[arr.length] to arr[arr.length - 1]', () => {
  const r = analyze('return arr[arr.length];', 'java');
  assert.ok(r.fixedCode.includes('arr.length - 1'), `expected fix, got: ${r.fixedCode}`);
});

// ── C++ ───────────────────────────────────────────────────────────────────────
console.log('\nC++:');

test('detects gets() usage', () => {
  const r = analyze('gets(buffer);', 'cpp');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'critical'), 'expected critical severity');
});

test('detects off-by-one with numeric bound (i <= 5)', () => {
  const r = analyze('for(int i = 0; i <= 5; i++) {', 'cpp');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'high'), 'expected high severity');
});

test('fixedCode replaces gets() with fgets()', () => {
  const r = analyze('gets(buf);', 'cpp');
  assert.ok(r.fixedCode.includes('fgets'), `expected fgets fix, got: ${r.fixedCode}`);
});

// ── C ─────────────────────────────────────────────────────────────────────────
console.log('\nC:');

test('detects uninitialized pointer declaration', () => {
  const r = analyze('    int *ptr;', 'c');
  assert.equal(r.hasIssues, true);
  assert.ok(r.issues.some(i => i.severity === 'critical'), 'expected critical severity');
});

test('detects gets() in C code', () => {
  const r = analyze('gets(input);', 'c');
  assert.equal(r.hasIssues, true);
});

test('detects off-by-one in C', () => {
  const r = analyze('for(int i = 0; i <= 5; i++) {', 'c');
  assert.equal(r.hasIssues, true);
});

// ── Summary ───────────────────────────────────────────────────────────────────
console.log(`\n${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
