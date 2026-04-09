# Self-Healing Debugger

A VS Code extension that provides AI-powered code debugging using Anthropic's Claude.

## Features

- Multi-language support (Python, JavaScript, Java, C++, C)
- AI-powered error detection and fixing
- Real-time code analysis
- Best practices suggestions
- Integrated into VS Code as a webview panel

## Setup

1. Install the extension (see Installation)
2. Get an Anthropic API key from [Anthropic Console](https://console.anthropic.com/)
3. Set the API key in VS Code settings:
   - Open VS Code Settings (Ctrl+,)
   - Search for "selfHealingDebugger.apiKey"
   - Enter your API key

## Usage

1. Open the Command Palette (Ctrl+Shift+P)
2. Run "Self-Healing Debugger: Open Self-Healing Debugger"
3. Select a programming language
4. Paste your code in the textarea
5. Click "Analyze & Fix Code"
6. Review the analysis and apply fixes

## Installation

### Local Development (Standalone Web App + Backend)

1. Clone this repository
2. Copy `backend/.env.example` to `backend/.env` and add your `ANTHROPIC_API_KEY`
3. Run `npm install`
4. Development: `npm run dev:full` (starts backend + frontend)
5. Open http://localhost:3000

### VS Code Extension Development

1. After local dev setup above
2. Run `npm run compile`
3. Run `npm run build-webview` (builds webview assets to dist/)
4. Press F5 in VS Code to launch Extension Development Host

### Publishing

To publish to VS Code Marketplace:

1. Create a publisher account
2. Run `vsce package` to create .vsix file
3. Upload to marketplace

## API Key

You need an Anthropic API key to use this extension. The key is stored securely in VS Code settings and used to analyze code with Claude AI.

**Security Note:** The API key is sent to Anthropic's servers for code analysis. Ensure you trust the code you're analyzing.

## Technologies

- VS Code Extension API
- React (for webview UI)
- Vite (build tool)
- Anthropic Claude API

## License

ISC