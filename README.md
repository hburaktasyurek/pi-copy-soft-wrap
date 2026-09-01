# pi-copy-soft-wrap

A [Pi](https://pi.dev) extension that removes visual soft-wrap line breaks from fullscreen text selections before copying them.

Pi's fullscreen TUI owns mouse selection and normally joins every selected visual row with `\n`. This extension patches that copy path so wrapped prose and URLs paste as continuous text while preserving obvious paragraphs, lists, block quotes, tables, and code.

## Install

```bash
pi install npm:pi-copy-soft-wrap
```

Set Pi to fullscreen mode if it is not already enabled:

```json
{
  "tuiMode": "fullscreen"
}
```

Restart Pi after installation.

## Scope and limitations

- Works only in fullscreen mode. Regular terminal selection is controlled by the terminal.
- Uses a conservative heuristic because Pi's renderer does not expose whether a row boundary is a soft wrap or a source newline.
- Patches Pi's private `TuiAltScreen.getActiveSelectionText()` method. A future Pi update may require a compatibility update.

## Development

```bash
npm test
pi -e .
```

## License

MIT
