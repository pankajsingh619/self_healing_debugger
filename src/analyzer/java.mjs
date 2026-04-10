const RULES = [
  {
    type: 'runtime',
    severity: 'critical',
    detect: (line) => /\/\s*0\b/.test(line),
    describe: () => 'Division by zero: dividing by literal 0 throws ArithmeticException at runtime',
    suggest: () => 'Add a zero check: if (b != 0) { return a / b; } else { throw new IllegalArgumentException("divisor cannot be zero"); }',
    fix: (line) => line,
  },
  {
    type: 'logic',
    severity: 'high',
    detect: (line) => /catch\s*\([^)]+\)\s*\{\s*\}/.test(line),
    describe: () => 'Empty catch block silently swallows exceptions, making bugs invisible and hard to debug',
    suggest: () => 'Log the exception: } catch (Exception e) { System.err.println("Error: " + e.getMessage()); }',
    fix: (line) => line.replace(
      /catch\s*\(([^)]+)\)\s*\{\s*\}/,
      'catch ($1) { System.err.println("Error: " + $1.getMessage()); }'
    ),
  },
  {
    type: 'logic',
    severity: 'high',
    detect: (line) => /\w+\[\w+\.length\]/.test(line),
    describe: () => 'Array index out of bounds: arr[arr.length] is one past the last valid index (valid range is 0 to length-1)',
    suggest: () => 'Use arr[arr.length - 1] to access the last element',
    fix: (line) => line.replace(/(\w+)\[(\w+)\.length\]/g, '$1[$2.length - 1]'),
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
      : ['Consider using Optional<T> for nullable return values', 'Add unit tests with JUnit 5'],
    explanation: hasIssues
      ? `Found ${issues.length} issue(s) in Java code.`
      : 'No issues detected. Code follows good Java practices.',
  };
}
