# Happy Birthday, Megha 🤍

A scrollytelling birthday website — plain HTML/CSS/JS, no build step needed.

## Structure
```
index.html      -> page structure
style.css       -> all styling/design
script.js       -> memory data (photo + caption), scroll animations, petals, confetti
photos/         -> your 13 photos (already compressed for web)
```

## To edit
- Change photos or captions: open `script.js`, edit the `memories` array at the top (each item is `{ src, caption }`, in the order they'll appear while scrolling).
- Change the final birthday message: edit the text inside `<section class="finale">` in `index.html`.
- Colors/fonts: edit the `:root` variables at the top of `style.css`.

## Run locally
No install needed — just open `index.html` in a browser. Or, for a local server:
```
npx serve .
```

## Deploy (GitHub + Vercel)
```bash
git init
git add .
git commit -m "birthday site for Megha"
git branch -M main
git remote add origin <your-empty-github-repo-url>
git push -u origin main
```
Then on vercel.com: **New Project → Import** your repo → Framework preset: **Other** → Deploy.
(No build command needed — it's a static site.)

Or drag-and-drop the whole folder onto https://app.netlify.com/drop for an instant link.
