"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const child_process_1 = require("child_process");
function activate(context) {
    // Crear botón en la barra de estado
    const statusBarBtn = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarBtn.command = 'credeasy.setup';
    statusBarBtn.text = `$(key) CredEasy`;
    statusBarBtn.tooltip = 'Abrir panel de credenciales Git';
    statusBarBtn.show();
    // Añadir a suscripciones para que sea permanente
    context.subscriptions.push(statusBarBtn);
    let setup = vscode.commands.registerCommand('credeasy.setup', () => {
        const panel = vscode.window.createWebviewPanel('gitLogin', 'CredEasy: Git Login', vscode.ViewColumn.One, { enableScripts: true });
        panel.webview.html = getWebviewContent();
        panel.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'saveConfig':
                    const { name, email } = message.data;
                    (0, child_process_1.exec)(`git config --global user.name "${name}" && git config --global user.email "${email}"`, (err) => {
                        if (err) {
                            vscode.window.showErrorMessage('Error al configurar: ' + err.message);
                        }
                        else {
                            vscode.window.showInformationMessage(`✅ Git configurado: ${name}`);
                            panel.dispose();
                        }
                    });
                    break;
                case 'clearConfig':
                    (0, child_process_1.exec)(`git config --global --unset-all user.name && git config --global --unset-all user.email`, (err) => {
                        if (err) {
                            vscode.window.showErrorMessage('No se pudieron eliminar las credenciales.');
                        }
                        else {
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
function deactivate() { }
//# sourceMappingURL=extension.js.map