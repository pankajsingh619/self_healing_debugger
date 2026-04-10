const RULES = [
  {
    type: 'runtime',
    severity: 'critical',
    detect: (line) => /\/\s*len\s*\(/.test(line),
    describe: () => 'Division by len() may fail at runtime if the collection is empty — check bounds before dividing',
    suggest: () => 'if len(numbers) > 0: result = total / len(numbers)',
    fix: (line) => line,
  },
  {
    type: 'logic',
    severity: 'high',
    detect: (line) => /\bdef\s+\w+\s*\([^)]*=\s*\[\s*\]/.test(line),
    describe: () => 'Mutable default list argument: list is shared across all calls, mutations persist',
    suggest: () => 'Use def foo(items=None): if items is None: items = []',
    fix: (line) => line.replace(/=\s*\[\s*\]/, '=None'),
  },
  {
    type: 'logic',
    severity: 'high',
    detect: (line) => /\bdef\s+\w+\s*\([^)]*=\s*\{\s*\}/.test(line),
    describe: () => 'Mutable default dict argument: dict is shared across all calls, mutations persist',
    suggest: () => 'Use def foo(data=None): if data is None: data = {}',
    fix: (line) => line.replace(/=\s*\{\s*\}/, '=None'),
  },
  {
    type: 'error',
    severity: 'medium',
    detect: (line) => /^\s*except\s*:\s*$/.test(line),
    describe: () => 'Bare except clause catches all exceptions including KeyboardInterrupt and SystemExit',
    suggest: () => 'Use except Exception: or specify the exception type: except ValueError:',
    fix: (line) => line.replace(/except\s*:/, 'except Exception:'),
  },
  {
    type: 'style',
    severity: 'low',
    detect: (line) => /^\s*global\s+\w+/.test(line),
    describe: () => 'Global variable usage complicates testing and refactoring — consider passing as parameter',
    suggest: () => 'Refactor to pass variable as function parameter instead',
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
      : ['Use type hints for better IDE support', 'Use docstrings to document functions'],
    explanation: hasIssues
      ? `Found ${issues.length} issue(s) in Python code.`
      : 'No issues detected.',
  };
}
