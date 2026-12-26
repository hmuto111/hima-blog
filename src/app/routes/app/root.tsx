import { Outlet, useLoaderData } from "react-router";
import type { LayoutData } from "@/app/loaders";
import { BlogLayout } from "@/components/blog-layout/blog-layout";

const AppRoot = () => {
  const { tags } = useLoaderData<LayoutData>();
  return (
    <BlogLayout tags={tags}>
      <Outlet />
    </BlogLayout>
  );
};

export default AppRoot;
