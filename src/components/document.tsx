import type { ReactNode } from "react";

/** サーバーが返す HTML の外枠 */
export const Document = ({ children }: { children?: ReactNode }) => (
  <html lang="ja">
    <head>
      <meta charSet="UTF-8" />
      <link rel="icon" type="image/png" href="/himajin-logo.png" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    </head>
    <body>
      <div id="root">{children}</div>
    </body>
  </html>
);
