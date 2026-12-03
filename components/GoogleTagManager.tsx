// Google Tag Manager container (not a secret). Tags, triggers and consent rules live in the GTM workspace.
export const GTM_ID = "GTM-WTS8T69D";

const GTM_SNIPPET = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`;

/**
 * Google's standard GTM loader, placed in the root layout's <head> so it is in the server-rendered HTML
 * and runs once per full page load. Client-side route changes reuse it (no duplicate container loads).
 */
export function GoogleTagManagerScript() {
  return <script id="gtm-init" dangerouslySetInnerHTML={{ __html: GTM_SNIPPET }} />;
}

/** Fallback for visitors without JavaScript; Google asks for it right after the opening <body> tag. */
export function GoogleTagManagerNoScript() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}
