import { PageSEO } from "@/components/SEO";

const Portfolio = () => {
  return (
    <>
      <PageSEO
        title={"ポートフォリオ"}
        description="hmuto111のポートフォリオページです。これまでの制作物や技術スタックを紹介しています。"
        tags={["@hmuto111", "ポートフォリオ", "制作物", "技術スタック"]}
        url={`${window.location.origin}/portfolio`}
      />

      <div>ポートフォリオページは作成中です</div>
    </>
  );
};

export default Portfolio;
