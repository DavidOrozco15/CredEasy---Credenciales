import * as vscode from 'vscode';
import { exec } from 'child_process';

export function activate(context: vscode.ExtensionContext) {

    // Crear botón en la barra de estado
    const statusBarBtn = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarBtn.command = 'credeasy.setup';
    statusBarBtn.text = `$(key) CredEasy`;
    statusBarBtn.tooltip = 'Abrir panel de credenciales Git';
    statusBarBtn.show();

    // Añadir a suscripciones para que sea permanente
    context.subscriptions.push(statusBarBtn);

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
                    break;

                case 'clearConfig':
                    exec(`git config --global --unset-all user.name && git config --global --unset-all user.email`, (err) => {
                        if (err) {
                            vscode.window.showErrorMessage('No se pudieron eliminar las credenciales.');
                        } else {
                            vscode.window.showWarningMessage('🗑️ Credenciales eliminadas globalmente.');
                            panel.dispose();
                        }
                    });
                    break;
            }
        });
    });

    context.subscriptions.push(setup);
}

function getWebviewContent() {
    // Tu HTML actual aquí...
    return `...`; 
}

export function deactivate() {}