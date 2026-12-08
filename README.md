# rcman website

An Angular site for [rcman](https://github.com/Zarestia-Dev/rcman), a framework-agnostic Rust configuration library.

## Run locally

Use Node.js 22.22.3+, 24.15+, or 26+ on a supported Angular release line.

```sh
npm ci
npm start
```

Open http://localhost:4200. Run `npm run build` to generate a static production build in `dist/rcman-website/browser`.

The Material theme and component overrides live in `src/styles.scss`. The theme picker follows the system color scheme by default and stores an explicit preference in the browser. Scroll reveals, the configuration flow animation, and smooth scrolling respect the operating system’s reduced-motion preference.

The Rust quickstart snippets are in `src/app/examples.ts`. They use the public rcman API and link to the upstream examples.
