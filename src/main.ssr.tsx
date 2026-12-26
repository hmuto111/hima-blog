import { StrictMode, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from "react-router";
import { defineRender } from "void";
import { createRoutes } from "./app/routes";
import { Document } from "./components/document";
import { SiteUrlContext } from "./components/site-url";
import { serverDataSource } from "./server/data-source";
import "./styles";

const handler = createStaticHandler(createRoutes(serverDataSource));

export default defineRender(async (c, assetTags) => {
  const { url, method, signal } = c.req.raw;
  const { origin, pathname, searchParams } = new URL(url);
  const isSearch = searchParams.has("q") || searchParams.has("tag");

  const respond = (
    page: ReactNode,
    status: number,
    { script = "", noindex = false } = {}
  ) => {
    const html = renderToString(page);
    const head = html.indexOf("</head>");
    const body = html.lastIndexOf("</body>");
    return new Response(
      "<!DOCTYPE html>" +
        html.slice(0, head) +
        assetTags.css +
        assetTags.preloads +
        html.slice(head, body) +
        script +
        assetTags.body +
        html.slice(body),
      {
        status,
        headers: {
          "content-type": "text/html; charset=utf-8",
          // 検索語の数だけキャッシュが増えないようにする
          ...(isSearch ? { "x-revalidate": "0" } : {}),
          ...(noindex ? { "x-robots-tag": "noindex" } : {}),
        },
      }
    );
  };

  // 管理画面はブラウザだけで描画する
  if (/^\/admin(\/|$)/.test(pathname)) {
    return respond(<Document />, 200, { noindex: true });
  }

  const context = await handler.query(
    new Request(url, { method: method === "HEAD" ? "GET" : method, signal })
  );
  if (context instanceof Response) return context;

  if (context.errors) {
    // 中身のないページを返し、ブラウザ側でもう一度読み込ませる
    console.error("ページの描画に失敗しました:", context.errors);
    return respond(<Document />, context.statusCode, { noindex: true });
  }

  const router = createStaticRouter(handler.dataRoutes, context);
  const hydrationData = JSON.stringify({
    loaderData: context.loaderData,
  }).replaceAll("<", "\\u003c");

  return respond(
    <Document>
      <StrictMode>
        <SiteUrlContext.Provider value={origin}>
          <StaticRouterProvider
            router={router}
            context={context}
            hydrate={false}
          />
        </SiteUrlContext.Provider>
      </StrictMode>
    </Document>,
    context.statusCode,
    { script: `<script>window.__HYDRATION_DATA__=${hydrationData}</script>` }
  );
});
