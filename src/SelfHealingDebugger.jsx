import React, { useState } from 'react';
import { AlertCircle, CheckCircle, Code, Zap, Play, Copy, Download } from 'lucide-react';

const SelfHealingDebugger = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [error, setError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [fixedCode, setFixedCode] = useState('');

  const analyzeCode = async () => {
    if (!code.trim()) {
      setError('Please enter some code to analyze');
      return;
    }
    // Backend handles API key - no client-side check needed

    setIsAnalyzing(true);
    setError('');
    setAnalysis(null);
    setFixedCode('');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language
        })
      });

      const data = await response.json();
      const content = data.content[0].text;

      // Clean and parse JSON response
      let cleanContent = content.trim();
      cleanContent = cleanContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');

      const result = JSON.parse(cleanContent);
      setAnalysis(result);
      setFixedCode(result.fixedCode || '');
    } catch (err) {
      setError('Analysis failed: ' + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applyFix = () => {
    if (fixedCode) {
      setCode(fixedCode);
      setAnalysis(null);
      setFixedCode('');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 border-red-300',
      high: 'bg-orange-100 text-orange-800 border-orange-300',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      low: 'bg-blue-100 text-blue-800 border-blue-300'
    };
    return colors[severity] || colors.medium;
  };

  const getTypeIcon = (type) => {
    return type === 'syntax' ? '🔴' : type === 'logic' ? '🟡' :
           type === 'runtime' ? '🟠' : type === 'performance' ? '🔵' : '🟣';
  };

  const exampleCode = {
    python: `def calculate_average(numbers):
    total = 0
    for num in numbers:
        total += num
    return total / len(numbers)

result = calculate_average([])
print(result)`,
    javascript: `function findMax(arr) {
    let max = arr[0];
    for (let i = 1; i <= arr.length; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
    }
    return max;
}

console.log(findMax([1, 5, 3, 9, 2]));`,
    java: `public class Calculator {
    public static void main(String[] args) {
        int result = divide(10, 0);
        System.out.println(result);
    }

    public static int divide(int a, int b) {
        return a / b;
    }
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int arr[5] = {1, 2, 3, 4, 5};
    for(int i = 0; i <= 5; i++) {
        cout << arr[i] << endl;
    }
    return 0;
}`,
    c: `#include <stdio.h>

int main() {
    int *ptr;
    *ptr = 10;
    printf("%d", *ptr);
    return 0;
}`
  };

  const loadExample = () => {
    setCode(exampleCode[language] || '');
    setAnalysis(null);
    setFixedCode('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Zap className="w-12 h-12 text-yellow-400" />
            <h1 className="text-4xl font-bold text-white">Self-Healing Debugger</h1>
          </div>
          <p className="text-gray-300 text-lg">AI-powered debugging for Java, Python, C, C++, JavaScript & more</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-blue-400" />
                <h2 className="text-xl font-semibold text-white">Your Code</h2>
              </div>
              <div className="flex gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="px-3 py-1.5 bg-white/20 text-white rounded-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                  <option value="c">C</option>
                </select>
                <button
                  onClick={loadExample}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition-colors"
                >
                  Load Example
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={`Paste your ${language} code here...`}
              className="w-full h-96 p-4 bg-slate-900/50 text-gray-100 rounded-lg border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-none"
            />

            <button
              onClick={analyzeCode}
              disabled={isAnalyzing}
              className="w-full mt-4 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  Analyze & Fix Code
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-200">{error}</p>
              </div>
            )}
          </div>

          {/* Analysis Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              Analysis Results
            </h2>

            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {!analysis && !isAnalyzing && (
                <div className="text-center py-12 text-gray-400">
                  <Code className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Enter code and click "Analyze & Fix Code" to begin</p>
                </div>
              )}

              {analysis && (
                <>
                  {analysis.hasIssues ? (
                    <div className="space-y-3">
                      <div className="p-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg">
                        <p className="text-yellow-200 font-semibold">
                          Found {analysis.issues.length} issue{analysis.issues.length > 1 ? 's' : ''}
                        </p>
                      </div>

                      {analysis.issues.map((issue, idx) => (
                        <div
                          key={idx}
                          className={`p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}
                        >
                          <div className="flex items-start gap-2 mb-2">
                            <span className="text-xl">{getTypeIcon(issue.type)}</span>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold capitalize">{issue.type}</span>
                                <span className="px-2 py-0.5 bg-white/30 rounded text-xs uppercase">
                                  {issue.severity}
                                </span>
                                {issue.line && (
                                  <span className="text-xs opacity-75">Line {issue.line}</span>
                                )}
                              </div>
                              <p className="text-sm mb-2">{issue.description}</p>
                              <div className="p-2 bg-white/20 rounded text-sm">
                                <strong>Fix:</strong> {issue.suggestion}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {fixedCode && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-white font-semibold">Fixed Code:</h3>
                            <div className="flex gap-2">
                              <button
                                onClick={() => copyToClipboard(fixedCode)}
                                className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white rounded text-sm flex items-center gap-1 transition-colors"
                              >
                                <Copy className="w-4 h-4" />
                                Copy
                              </button>
                              <button
                                onClick={applyFix}
                                className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm flex items-center gap-1 transition-colors"
                              >
                                <Zap className="w-4 h-4" />
                                Apply Fix
                              </button>
                            </div>
                          </div>
                          <pre className="p-4 bg-slate-900/70 text-gray-100 rounded-lg overflow-x-auto text-sm">
                            <code>{fixedCode}</code>
                          </pre>
                        </div>
                      )}

                      {analysis.explanation && (
                        <div className="p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg">
                          <h4 className="text-blue-200 font-semibold mb-2">Explanation:</h4>
                          <p className="text-blue-100 text-sm">{analysis.explanation}</p>
                        </div>
                      )}

                      {analysis.improvements && analysis.improvements.length > 0 && (
                        <div className="p-4 bg-purple-500/20 border border-purple-500/50 rounded-lg">
                          <h4 className="text-purple-200 font-semibold mb-2">Additional Improvements:</h4>
                          <ul className="list-disc list-inside space-y-1 text-purple-100 text-sm">
                            {analysis.improvements.map((imp, idx) => (
                              <li key={idx}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-6 bg-green-500/20 border border-green-500/50 rounded-lg text-center">
                      <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                      <p className="text-green-200 font-semibold text-lg">No issues found!</p>
                      <p className="text-green-300 text-sm mt-2">Your code looks good.</p>
                      {analysis.improvements && analysis.improvements.length > 0 && (
                        <div className="mt-4 p-3 bg-white/10 rounded-lg text-left">
                          <h4 className="text-green-200 font-semibold mb-2">Suggestions:</h4>
                          <ul className="list-disc list-inside space-y-1 text-green-100 text-sm">
                            {analysis.improvements.map((imp, idx) => (
                              <li key={idx}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { icon: '🔍', title: 'Smart Detection', desc: 'Identifies syntax, logic & runtime errors' },
            { icon: '⚡', title: 'Auto-Fix', desc: 'Automatically repairs detected issues' },
            { icon: '🎯', title: 'Best Practices', desc: 'Suggests code improvements' },
            { icon: '🌐', title: 'Multi-Language', desc: 'Supports 5+ programming languages' }
          ].map((feature, idx) => (
            <div key={idx} className="bg-white/10 backdrop-blur-lg rounded-lg p-4 border border-white/20 text-center">
              <div className="text-3xl mb-2">{feature.icon}</div>
              <h3 className="text-white font-semibold mb-1">{feature.title}</h3>
              <p className="text-gray-300 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SelfHealingDebugger;
