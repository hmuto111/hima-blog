import { Outlet, useLoaderData } from "react-router";
import type { LayoutData } from "@/app/loaders";
import { BlogLayout } from "@/components/blog-layout/blog-layout";

const AdminRoot = () => {
  const { tags } = useLoaderData<LayoutData>();
  return (
    <BlogLayout role="admin" tags={tags}>
      <Outlet />
    </BlogLayout>
  );
};

export default AdminRoot;
