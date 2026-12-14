# Slice 8, task 8.6, part 4 — done

# Side-by-side buttons have the same size

The first pull request of the new screen organisation. The Telegram page and
the new home page follow in their own pull requests.

## What changed

- `ButtonPair` gives two buttons the same width and height: "Edit" and
  "Delete", "Yes, delete" and "Cancel", "Yes, unlink" and "Cancel"
- "Save" and "Cancel" in the medication form were one below the other; they are
  side by side and use the same component
- When the two do not fit side by side, as with enlarged text on a phone, one
  goes below the other, still with the same size
- `Button` takes a `size`, so a blue button in a pair uses the size of the white
  one. Buttons on their own keep their size
- No new automated test: the component tests run in jsdom, which does not
  calculate sizes. The existing tests cover what each button does
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Measured in Chrome against a stand-in for the API, at phone and computer
  widths: each pair differed before and matches now
- With enlarged browser text, the labels stay inside the buttons, except with
  text at twice the size on the narrowest phone width
- Found in the code review: the first version kept the two always side by side,
  and with enlarged text the labels spilled out of the buttons

## Checked in production with `curl`

- The interface's page, `/login` and `/account` answer `200`
- The delivered code carries the styles of the button pair
