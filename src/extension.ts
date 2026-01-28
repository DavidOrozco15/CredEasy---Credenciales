import * as vscode from 'vscode';
import { exec } from 'child_process';

export function activate(context: vscode.ExtensionContext) {

    const statusBarBtn = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarBtn.command = 'credeasy.setup';
    statusBarBtn.text = `$(key) CredEasy`;
    statusBarBtn.tooltip = 'Abrir panel de credenciales Git';
    statusBarBtn.show();

    let setup = vscode.commands.registerCommand('credeasy.setup', () => {
        const panel = vscode.window.createWebviewPanel(
            'gitLogin',
            'CredEasy: Git Login',
            vscode.ViewColumn.One,
            { enableScripts: true }
        );

        panel.webview.html = getWebviewContent();

        panel.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'saveConfig':
                    const { name, email } = message.data;
                    exec(`git config --global user.name "${name}" && git config --global user.email "${email}"`, (err) => {
                        if (err) {
                            vscode.window.showErrorMessage('Error al configurar: ' + err.message);
                        } else {
                            vscode.window.showInformationMessage(`✅ Git configurado: ${name}`);
                            panel.dispose();
                        }
                    });
                    return;

                case 'clearConfig':
                    exec(`git config --global --unset-all user.name && git config --global --unset-all user.email`, (err) => {
                        if (err) {
                            vscode.window.showErrorMessage('No se pudieron eliminar las credenciales.');
                        } else {
                            vscode.window.showWarningMessage('🗑️ Credenciales eliminadas globalmente.');
                            panel.dispose();
                        }
                    });
                    return;
            }
        });
    });

    context.subscriptions.push(setup, statusBarBtn);
}

function getWebviewContent() {
    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <style>
            body { 
                font-family: var(--vscode-font-family);
                display: flex; justify-content: center; align-items: center;
                height: 90vh; margin: 0; color: var(--vscode-foreground);
            }
            .card {
                background: var(--vscode-editor-background);
                border: 1px solid var(--vscode-widget-border);
                padding: 30px; border-radius: 12px;
                box-shadow: 0 8px 20px rgba(0,0,0,0.4);
                width: 280px; text-align: center;
            }
            h2 { color: var(--vscode-textLink-foreground); margin-bottom: 20px; font-size: 1.5rem; }
            .input-group { margin-bottom: 15px; text-align: left; }
            label { display: block; margin-bottom: 5px; font-size: 11px; text-transform: uppercase; opacity: 0.7; }
            input {
                width: 100%; padding: 8px;
                background: var(--vscode-input-background);
                color: var(--vscode-input-foreground);
                border: 1px solid var(--vscode-input-border);
                border-radius: 4px; box-sizing: border-box;
            }
            .btn-save {
                width: 100%; padding: 10px; margin-top: 15px;
                background: var(--vscode-button-background);
                color: var(--vscode-button-foreground);
                border: none; border-radius: 4px; cursor: pointer; font-weight: bold;
            }
            .btn-save:hover { background: var(--vscode-button-hoverBackground); }
            .btn-clear {
                display: inline-block; margin-top: 20px; font-size: 12px;
                color: var(--vscode-errorForeground);
                cursor: pointer; text-decoration: underline; background: none; border: none;
            }
            .btn-clear:hover { opacity: 0.8; }
            .icon { font-size: 40px; }
        </style>
    </head>
    <body>
        <div class="card">
            <div class="icon">👤</div>
            <h2>Git Config</h2>
            <div class="input-group">
                <label>Username</label>
                <input type="text" id="name" placeholder="Tu usuario">
            </div>
            <div class="input-group">
                <label>Email</label>
                <input type="email" id="email" placeholder="tu@correo.com">
            </div>
            <button class="btn-save" onclick="save()">Guardar Cambios</button>
            <button class="btn-clear" onclick="clearAll()">Eliminar mis credenciales</button>
        </div>

        <script>
            const vscode = acquireVsCodeApi();
            function save() {
                const name = document.getElementById('name').value;
                const email = document.getElementById('email').value;
                if(name && email) {
                    vscode.postMessage({ command: 'saveConfig', data: { name, email } });
                }
            }
            function clearAll() {
                vscode.postMessage({ command: 'clearConfig' });
            }
        </script>
    </body>
    </html>`;
}

export function deactivate() {}