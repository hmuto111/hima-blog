import type { RouteObject } from "react-router";

import AppRoot from "./routes/app/root";
import AdminRoot from "./routes/admin/root";
import { RouteError } from "./routes/error";
import Spinner from "@/components/spinner/spinner";
import { paths } from "@/config/paths";
import type { DataSource } from "./data";
import { createLoaders } from "./loaders";

/** サーバーとブラウザの両方で使うルート定義 */
export const createRoutes = (source: DataSource): RouteObject[] => {
  const loaders = createLoaders(source);

  return [
    {
      element: <AppRoot />,
      errorElement: <RouteError />,
      hydrateFallbackElement: <Spinner size="large" />,
      loader: loaders.layout,
      children: [
        {
          path: paths.app.home.path,
          loader: loaders.articles,
          lazy: async () => {
            const module = await import("./routes/app/home");
            return { Component: module.default };
          },
        },
        {
          path: paths.app.blog.path,
          loader: loaders.article,
          lazy: async () => {
            const module = await import("./routes/app/blog");
            return { Component: module.default };
          },
        },
      ],
    },
    {
      path: paths.portfolio.path,
      lazy: async () => {
        const module = await import("./routes/portfolio");
        return { Component: module.default };
      },
    },
    {
      path: paths.admin.login.path,
      hydrateFallbackElement: <Spinner size="large" />,
      lazy: async () => {
        const module = await import("./routes/admin/login");
        return { Component: module.default };
      },
    },
    {
      element: <AdminRoot />,
      errorElement: <RouteError />,
      hydrateFallbackElement: <Spinner size="large" />,
      loader: loaders.layout,
      children: [
        {
          path: paths.admin.home.path,
          loader: loaders.articles,
          lazy: async () => {
            const module = await import("./routes/admin/home");
            return { Component: module.default };
          },
        },
        {
          path: paths.admin.edit.path,
          lazy: async () => {
            const module = await import("./routes/admin/edit");
            return { Component: module.default };
          },
        },
        {
          path: paths.admin.post.path,
          lazy: async () => {
            const module = await import("./routes/admin/edit");
            return { Component: module.default };
          },
        },
      ],
    },
    {
      path: "*",
      loader: loaders.notFound,
      lazy: async () => {
        const module = await import("./routes/not-found");
        return { Component: module.default };
      },
    },
  ];
};
