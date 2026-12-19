# Cross-OS apps

- Prefer code that works on every OS when the user experience stays the same. Keep OS-specific code in one small module.
- Run the real test on the current machine's OS. WSL counts as Windows.

## No display

| Tier | Linux server | Mac without a GUI login | Result |
|---|---|---|---|
| 1 | Xvfb with `tauri-driver` or Playwright, plus screenshots | Log in with auto-login or Screen Sharing, then use `screencapture` | Real test |
| 2 | Run the parts without a UI on realistic fake data | Same | Best-effort PR |
| 3 | Nothing runs | Same | Best-effort PR |

## Windows from WSL

- Call `/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe`, because Windows tools are not on PATH.
- Build in a copy on the Windows disk, such as `C:\dev\<repo>`, never from `\\wsl$`.
- Install missing toolchains with `winget`.
- Build only a debug build of the changed app, then launch it and collect logs and a screenshot.
