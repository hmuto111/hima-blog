import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import {
  createBrowserRouter,
  matchRoutes,
  type HydrationState,
} from "react-router";
import { RouterProvider } from "react-router/dom";
import { createRoutes } from "./app/routes";
import { SiteUrlContext } from "./components/site-url";
import { clientDataSource } from "./features/blog/api/get-article";
import "./styles";

declare global {
  interface Window {
    __HYDRATION_DATA__?: HydrationState;
  }
}

const hydrationData = window.__HYDRATION_DATA__;
const routes = createRoutes(clientDataSource);

if (hydrationData) {
  // サーバーが描画したページと同じ部品を、先に読み込んでおく
  const matches = matchRoutes(routes, window.location) ?? [];
  await Promise.all(
    matches.map(async ({ route }) => {
      if (typeof route.lazy !== "function") return;
      Object.assign(route, await route.lazy(), { lazy: undefined });
    })
  );
}

const app = (
  <StrictMode>
    <SiteUrlContext.Provider value={window.location.origin}>
      <RouterProvider router={createBrowserRouter(routes, { hydrationData })} />
    </SiteUrlContext.Provider>
  </StrictMode>
);

const root = document.getElementById("root")!;
if (hydrationData) hydrateRoot(root, app);
else createRoot(root).render(app);
