import { Suspense } from "react";
import { getLandingPage, getPricingPage } from "@/services/page";
import LandingPageClient from "./landing-page-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  let canonicalUrl = `${process.env.NEXT_PUBLIC_WEB_URL}`;

  if (locale !== "en") {
    canonicalUrl = `${process.env.NEXT_PUBLIC_WEB_URL}/${locale}`;
  }

  return {
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const page = await getLandingPage(locale);
  const pricingPage = await getPricingPage(locale);

  return (
    <>
      {/* AI功能组件 - 使用客户端组件来处理交互 */}
      <Suspense fallback={<div>Loading AI Components...</div>}>
        <LandingPageClient page={page} pricing={pricingPage.pricing} />
      </Suspense>

      {/* 原有的页面组件 */}

    </>
  );
}
