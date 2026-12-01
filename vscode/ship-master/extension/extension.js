const vscode = require('vscode');
const { execFile } = require('child_process');
const fs = require('fs');
const LOG = '/tmp/ship-master.log';
let running = false;

function git(args, cwd) {
  return new Promise((resolve, reject) => {
    execFile('git', args, { cwd, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }, (err, stdout, stderr) => {
      fs.appendFileSync(LOG, `$ git ${args.join(' ')}\n${stdout}${stderr}`);
      if (err) reject(new Error(`git ${args.join(' ')} failed: ${(stderr || err.message).trim().split('\n').pop()}`));
      else resolve(stdout.trim());
    });
  });
}

function activate(context) {
  context.subscriptions.push(vscode.commands.registerCommand('shipMaster.run', async () => {
    if (running) return;
    running = true;
    const status = vscode.window.setStatusBarMessage('$(sync~spin) Shipping staging → master…');
    try {
      const cwd = vscode.workspace.workspaceFolders[0].uri.fsPath;
      fs.appendFileSync(LOG, `== ${new Date().toString()} ==\n`);
      const branch = await git(['branch', '--show-current'], cwd);
      if (branch !== 'staging') throw new Error(`On '${branch}', not staging - nothing pushed`);
      await git(['pull'], cwd);
      await git(['push'], cwd);
      await git(['push', 'origin', 'staging:master'], cwd);
      vscode.commands.executeCommand('git.refresh');
      status.dispose();
      vscode.window.setStatusBarMessage('$(check) staging → master pushed', 8000);
    } catch (e) {
      status.dispose();
      fs.appendFileSync(LOG, `FAILED: ${e.message}\n`);
      vscode.window.showErrorMessage(`Ship staging → master: ${e.message}`);
    } finally {
      running = false;
    }
  }));
}

module.exports = { activate, deactivate() {} };
