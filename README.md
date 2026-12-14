# aniqix.github.io

Personal portfolio of **Anik Das**, live at <https://aniqix.github.io>.

Plain HTML, CSS and JavaScript. No framework, no build step.

## Structure

```
index.html          home page: hero, about, work, explore, journey, connect
article.html        renders one Markdown post (article.html?post=<slug>)
css/style.css       all styles (colors are variables at the top)
js/main.js          background, typing effect, interactive terminal, post list
posts/posts.json    list of posts (title, date, summary, tags)
posts/*.md          the posts themselves
assets/             photo, favicon
serve.ps1           local preview server
```

## Preview locally

```powershell
.\serve.ps1
```

Then open http://localhost:8080. (Opening `index.html` directly works too, but posts won't load.)

## Add a post

1. Write `posts/my-post.md`.
2. Add `{ "slug": "my-post", "title": "...", "date": "YYYY-MM-DD", "summary": "...", "tags": [] }` to `posts/posts.json`.
3. `git add . ; git commit -m "Add post" ; git push`

## Swap in your photo

Put your photo at `assets/photo.jpg` and change `assets/avatar.svg` to `assets/photo.jpg` in `index.html`.
