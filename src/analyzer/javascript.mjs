const RULES = [
  {
    type: 'logic',
    severity: 'high',
    detect: (line) => /\b\w+\s*<=\s*\w+\.length\b/.test(line),
    describe: () => 'Off-by-one error: <= with .length accesses an undefined index (arrays are 0-indexed, last valid index is length-1)',
    suggest: () => 'Change <= to < in the loop condition',
    fix: (line) => line.replace(/(\b\w+\s*)(<=)(\s*\w+\.length\b)/g, '$1<$3'),
  },
  {
    type: 'logic',
    severity: 'medium',
    detect: (line) => /[^=!<>]={2}[^=]/.test(line) || /[^!]!=[^=]/.test(line),
    describe: () => 'Loose equality (== or !=) causes unexpected type coercion — "0" == 0 is true in JavaScript',
    suggest: () => 'Use === and !== for strict equality checks',
    fix: (line) => line
      .replace(/([^=!<>])==([^=])/g, '$1===$2')
      .replace(/([^!])!=([^=])/g, '$1!==$2'),
  },
  {
    type: 'performance',
    severity: 'low',
    detect: (line) => /^\s*var\s+/.test(line),
    describe: () => 'var is function-scoped and hoisted, which can cause subtle bugs — prefer const or let',
    suggest: () => 'Use const for values that do not change, or let for reassignable variables',
    fix: (line) => line.replace(/^(\s*)var\s+/, '$1const '),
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
      : ['Add JSDoc comments for better documentation', 'Consider TypeScript for type safety'],
    explanation: hasIssues
      ? `Auto-fixed ${issues.length} issue(s): ${issues.map(i => i.description.split(':')[0]).join('; ')}.`
      : 'No issues detected. Code follows good JavaScript practices.',
  };
}
