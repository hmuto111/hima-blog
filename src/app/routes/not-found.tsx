import { PageSEO } from "@/components/SEO";

const NotFound = () => (
  <>
    <PageSEO
      title="ページが見つかりません"
      description="お探しのページは存在しないか、削除された可能性があります。"
      noindex
    />
    <div>notfound</div>
  </>
);

export default NotFound;
