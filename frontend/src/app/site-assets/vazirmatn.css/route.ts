/** Shared Vazirmatn font CSS for every customer site served by the shared Next.js app. */
const FONT_FACES = [
  { weight: 400, file: "vazirmatn-regular.woff2" },
  { weight: 500, file: "vazirmatn-medium.woff2" },
  { weight: 600, file: "vazirmatn-semibold.woff2" },
  { weight: 700, file: "vazirmatn-bold.woff2" },
];

const CSS = `${FONT_FACES.map(
  (font) => `@font-face {
  font-family: "Vazirmatn";
  src: url("/site-assets/fonts/${font.file}") format("woff2");
  font-weight: ${font.weight};
  font-style: normal;
  font-display: swap;
}`,
).join("\n")}

:root {
  --font-vazirmatn: "Vazirmatn", Tahoma, "Segoe UI", sans-serif;
}

body {
  font-family: var(--font-vazirmatn);
}
`;

export function GET() {
  return new Response(CSS, {
    status: 200,
    headers: {
      "content-type": "text/css; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
