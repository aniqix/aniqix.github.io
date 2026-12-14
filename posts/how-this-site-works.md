# How this site works (and how I add posts)

This is a sample post. It shows what a note looks like here, and it doubles as a reminder to myself of how to add new ones.

## The setup

The whole site is plain **HTML, CSS and JavaScript**. No framework and no build step. GitHub Pages serves the files exactly as they are in the repository.

Notes like this one are written in Markdown and turned into HTML in the browser when you open them.

## Adding a new post

1. Create a file in the `posts/` folder, for example `posts/my-first-note.md`.
2. Write the note in Markdown.
3. Add an entry to `posts/posts.json`:

```json
{
  "slug": "my-first-note",
  "title": "My first note",
  "date": "2026-12-20",
  "summary": "One line about what this note covers.",
  "tags": ["python"]
}
```

4. Commit and push:

```bash
git add .
git commit -m "Add post: my first note"
git push
```

The `slug` must match the file name without `.md`, using only letters, numbers and dashes.

## Markdown cheat sheet

- `**bold**` gives **bold**, `*italic*` gives *italic*
- `` `code` `` gives `inline code`
- `[link](https://example.com)` gives a [link](https://github.com/aniqix)
- Lines starting with `>` become quotes:

> The best way to learn something is to explain it simply.

That's it. Write, push, done.
