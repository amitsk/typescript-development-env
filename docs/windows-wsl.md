# Windows Setup with WSL

[Back to README](../README.md) | [Troubleshooting](./troubleshooting.md)

The tutorial uses Bash commands. On Windows, use WSL 2 with Ubuntu for the same command syntax. The repository also tests its automated reference checks on native Windows runners, but the walkthrough below is for WSL; do not mix PowerShell and Linux paths in one project session.

## 1. Install Ubuntu in WSL

In **PowerShell as administrator**, run:

```powershell
wsl --install
```

Restart if prompted, launch Ubuntu from the Start menu, and create your Linux username/password. Back in PowerShell, `wsl --list --verbose` should list Ubuntu with version 2. Follow [Microsoft’s installation guide](https://learn.microsoft.com/en-us/windows/wsl/install) if WSL is already installed, blocked by organization policy, or needs manual setup.

## 2. Install Tools Inside Ubuntu

All following commands run in **Ubuntu’s Bash terminal**:

```bash
sudo apt update
sudo apt install git curl ca-certificates
mkdir -p ~/projects
cd ~/projects
```

Install [nvm using its official instructions](https://github.com/nvm-sh/nvm#installing-and-updating), close/reopen Ubuntu, and run:

```bash
nvm install 24
nvm use 24
npm install --global pnpm@10.34.10
node --version
pnpm --version
command -v node
command -v pnpm
```

Expect `v24.x.x`, `10.34.10`, and Linux executable paths. If a command points into `/mnt/c/Program Files/` or ends in `.exe`, you are using a Windows tool from Linux; fix the version manager/PATH before continuing. Keep the project under `~/projects` in the Linux filesystem for consistent paths and file watching.

## 3. Run the Capstone

```bash
git clone https://github.com/amitsk/typescript-development-env.git
cd typescript-development-env
pnpm --dir examples/capstone install --frozen-lockfile
pnpm --dir examples/capstone run ci
pnpm --dir examples/capstone dev --host 0.0.0.0
```

Open the printed port using `http://localhost:5173` in your Windows browser, adjusting the port if Vite prints another one. Expect `2 + 3 = 5`. The explicit host binding allows access from outside the Linux process namespace; use it on your development machine only. Stop Vite with Ctrl+C. Consult [Microsoft’s WSL networking guide](https://learn.microsoft.com/en-us/windows/wsl/networking) if localhost forwarding is unavailable in your configuration.

For VS Code, install its WSL extension and open the folder through “WSL: Open Folder in WSL”, or run `code .` from Ubuntu after enabling that integration. Confirm the editor indicates a WSL connection. Install project extensions in WSL so the editor and terminal use the same tools.

## 4. Optional Persistence and Browser Checks

The SQLite exercise runs in the same Ubuntu terminal; follow [its README](../examples/sqlite/README.md), including `cp .env.example .env`. Keep database files in the Linux project directory.

For the automated browser check, from the guide repository root:

```bash
pnpm install --frozen-lockfile
pnpm exec playwright install --with-deps chromium
pnpm test:browser
```

Playwright uses headless Chromium, so no Linux desktop is required. Its dependency installer may request `sudo`; a package-install or permission error should be resolved before running the browser test. The [maintenance guide](./maintaining.md) lists all checks and the limits of local verification.

**Checkpoint:** The terminal and editor both use Linux tools, the capstone checks pass, and the Windows browser displays the calculator. Explain why installing Node only on Windows does not establish the same Linux toolchain. This walkthrough is documented from the official WSL instructions; native Windows CI is not a substitute for a manual WSL check.
