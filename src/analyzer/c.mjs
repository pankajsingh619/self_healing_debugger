const RULES = [
  {
    type: 'logic',
    severity: 'high',
    detect: (line) => /\bi\s*<=\s*\d+\b/.test(line),
    describe: () => 'Off-by-one: using <= with a fixed array size causes out-of-bounds memory access',
    suggest: () => 'Use < instead of <=',
    fix: (line) => line.replace(/(\bi\s*)(<=)(\s*\d+)/g, '$1<$3'),
  },
  {
    type: 'security',
    severity: 'critical',
    detect: (line) => /\bgets\s*\(/.test(line),
    describe: () => 'gets() is unsafe and removed in C11 — no bounds checking, trivially exploitable',
    suggest: () => 'Use fgets(buf, sizeof(buf), stdin)',
    fix: (line) => line.replace(/\bgets\s*\((\w+)\)/g, 'fgets($1, sizeof($1), stdin)'),
  },
  {
    type: 'runtime',
    severity: 'critical',
    detect: (line) => /^\s*(?:int|char|float|double)\s*\*\s*\w+\s*;/.test(line),
    describe: () => 'Uninitialized pointer: declared without allocation — dereferencing is undefined behavior',
    suggest: () => 'Initialize with NULL: int *ptr = NULL; then allocate: ptr = (int*)malloc(sizeof(int));',
    fix: (line) => line.replace(
      /^(\s*(?:int|char|float|double)\s*\*\s*\w+)\s*;/,
      '$1 = NULL; /* allocate with malloc before use */'
    ),
  },
];

export function analyze({ code, lines }) {
  const issues = [];
  const fixedLines = [...lines];

  lines.forEach((line, idx) => {
    RULES.forEach((rule) => {
      if (rule.detect(line)) {
        issues.push({
          type: rule.type,
          severity: rule.severity,
          line: idx + 1,
          description: rule.describe(line),
          suggestion: rule.suggest(line),
        });
        fixedLines[idx] = rule.fix(fixedLines[idx]);
      }
    });
  });

  const hasIssues = issues.length > 0;
  return {
    hasIssues,
    issues,
    fixedCode: fixedLines.join('\n'),
    improvements: hasIssues
      ? []
      : ['Run valgrind to check for memory leaks', 'Add assertions with assert.h to validate inputs'],
    explanation: hasIssues
      ? `Found ${issues.length} issue(s) in C code.`
      : 'No issues detected.',
  };
}
