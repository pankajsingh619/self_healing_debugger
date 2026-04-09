"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = require("vscode");
const path = require("path");
function activate(context) {
    console.log('Self-Healing Debugger extension is now active!');
    let disposable = vscode.commands.registerCommand('selfHealingDebugger.open', () => {
        const panel = vscode.window.createWebviewPanel('selfHealingDebugger', 'Self-Healing Debugger', vscode.ViewColumn.One, {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.file(path.join(context.extensionPath, 'dist'))]
        });
        const config = vscode.workspace.getConfiguration('selfHealingDebugger');
        const apiKey = config.get('apiKey', '');
        panel.webview.html = getWebviewContent(panel.webview, context.extensionPath, apiKey);
    });
    context.subscriptions.push(disposable);
}
exports.activate = activate;
function getWebviewContent(webview, extensionPath, apiKey) {
    const htmlPath = vscode.Uri.file(path.join(extensionPath, 'dist', 'index.html'));
    const htmlUri = webview.asWebviewUri(htmlPath);
    const scriptUri = webview.asWebviewUri(vscode.Uri.file(path.join(extensionPath, 'dist', 'assets', 'index-C97srHGX.js')));
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Self-Healing Debugger</title>
    <base href="${htmlUri.toString()}">
</head>
<body>
    <div id="root"></div>
    <script>
        window.apiKey = '${apiKey}';
    </script>
    <script type="module" src="${scriptUri.toString()}"></script>
</body>
</html>`;
}
function deactivate() { }
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map