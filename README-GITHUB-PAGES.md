# English For Free — GitHub Pages edition

## Deploy
1. Create a GitHub repository and upload the contents of this folder to its root.
2. Push the files to `main` (or `master`).
3. Open **Settings → Pages** and select **GitHub Actions** as the build/deployment source.
4. The included workflow deploys the site automatically after each push.
5. Wait for the Pages deployment to finish. The site URL appears in **Settings → Pages**.

## Language
A language selector is available at the top-right of each page. Choose **O‘zbekcha** to translate the visible interface and content from Azerbaijani into Uzbek. Translation uses Google's public web translation endpoint and is cached in the browser; an internet connection is required for text that has not been translated before. Choose **Azərbaycanca** to return to the original language.

## GitHub Pages limitations
GitHub Pages only hosts static files; it does not run Netlify Functions. The learning pages, exercises and browser-local progress work as static content. Features that require the server (teacher/admin panel, shared Google-Sheets/Netlify data, server-side password validation, feedback synchronization and cross-device synchronization) are not available in this GitHub Pages build. The original `netlify/` source is retained for a Netlify deployment.

## Local data
Progress and preferences are stored in the visitor's browser (`localStorage`). Clearing browser data can remove locally stored progress.
