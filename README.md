# retro-terminal

A theme mod for the Claude desktop app with three retro looks. It changes colors, fonts, message frames, the backdrop and (if you turn them on) sounds. The app's layout and controls stay exactly where they were.

| Look | What you get |
| --- | --- |
| **90s DOS** (default) | Deep blue screen, yellow and cyan highlights, double-line boxes with hard drop shadows, monospace everywhere, and a dotted CRT backdrop with scanlines and a blinking cursor. |
| **Classic desktop** | Late-90s desktop style: gray 3D bevels, navy title bars on replies, sunken input fields, and a teal desktop with a few icons, all behind a CRT glass. |
| **Amber** | An amber phosphor monitor: warm amber text on near-black, no backdrop. |

Text stays readable in all three: the colors are checked for contrast before they're applied.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install retro-terminal --marketplace Jazzbaron/retro-terminal
```

Answer `y` to add the marketplace, then press Enter to pick the user scope.

Or from a shell:

```bash
claude plugin install retro-terminal --marketplace Jazzbaron/retro-terminal
```

In the desktop app, where `/plugin` doesn't run: click **+** next to the prompt box, then **Plugins** → **Add marketplace**, enter `Jazzbaron/retro-terminal`, then **Add plugin**.

The look shows up in new sessions in the desktop app's Code tab.

## Switching looks

| Command | Does |
| --- | --- |
| `/retro dos` | 90s DOS |
| `/retro classic` (or `/retro 98`) | Classic desktop |
| `/retro amber` | Amber monitor |
| `/retro off` | Back to the app's own theme |
| `/retro` | Toggle on and off |

Your pick is remembered across sessions.

## Sound

The DOS and classic looks come with a soft CRT hum and short beeps for send, tool calls, done, errors and questions. Nothing plays until you press the speaker button in the app.

## Requirements

- The Claude desktop app's Code tab, with a recent Claude Code build that supports theme mods (they're in early access).
- A local session: the mod runs on your own computer.
- Only the desktop and mobile apps draw themes. Claude Code in a terminal or an editor keeps its usual look.
- Permission prompts always keep the app's own look.

## Remove

```
/plugin uninstall retro-terminal
```

Or just `/retro off` to keep it installed but switched off.

## Files

- `hooks/register.tsx`: the looks, the backdrop scenes and the `/retro` command.
- `hooks/register.test.tsx`: tests, run with `claude plugin test .`
- `hooks/make-colors.js`: the color helper from Claude Code's mod tooling, copied in unchanged.

## License

MIT. See [LICENSE](LICENSE).
