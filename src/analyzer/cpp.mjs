const RULES = [
  {
    type: 'logic',
    severity: 'high',
    detect: (line) => /\bi\s*<=\s*\d+\b/.test(line) || /\bi\s*<=\s*sizeof/.test(line),
    describe: () => 'Off-by-one: using <= with a fixed array size causes out-of-bounds memory access (undefined behavior)',
    suggest: () => 'Use < instead of <= in the loop condition',
    fix: (line) => line.replace(/(\bi\s*)(<=)(\s*(?:\d+|sizeof[^;)]+))/g, '$1<$3'),
  },
  {
    type: 'security',
    severity: 'critical',
    detect: (line) => /\bgets\s*\(/.test(line),
    describe: () => 'gets() has no bounds checking and is a classic buffer overflow vulnerability — removed in C++14',
    suggest: () => 'Use fgets(buf, sizeof(buf), stdin) instead',
    fix: (line) => line.replace(/\bgets\s*\((\w+)\)/g, 'fgets($1, sizeof($1), stdin)'),
  },
  {
    type: 'runtime',
    severity: 'critical',
    detect: (line) => /^\s*(?:int|char|float|double)\s*\*\s*\w+\s*;/.test(line),
    describe: () => 'Uninitialized pointer: declaring a raw pointer without allocation — dereferencing it is undefined behavior',
    suggest: () => 'Prefer smart pointers: std::unique_ptr<int> ptr = std::make_unique<int>(0);',
    fix: (line) => line,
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
      : ['Use std::vector instead of raw arrays', 'Use std::unique_ptr to avoid manual memory management'],
    explanation: hasIssues
      ? `Found ${issues.length} issue(s) in C++ code.`
      : 'No issues detected.',
  };
}
