"use client";

import { useState, useRef } from "react";
import AIImageSection from "@/components/ai-image-section";
import TextToImageInspiration from "@/components/text-to-image-inspiration";
import ImageToImageInspiration from "@/components/image-to-image-inspiration";
import MultiImageCreationInspiration from "@/components/multi-image-creation-inspiration";
import VideoGenerationShowcase from "@/components/video-generation-showcase";
import TrendingNow from "@/components/trending-now";
import FeaturesShowcase from "@/components/features-showcase";
import Pricing from "@/components/blocks/pricing";
import FAQ from "@/components/blocks/faq";
import { LandingPage } from "@/types/pages/landing";
import type { Pricing as PricingType } from "@/types/blocks/pricing";

interface LandingPageClientProps {
  page: LandingPage;
  pricing?: PricingType;
}

export default function LandingPageClient({ page, pricing }: LandingPageClientProps) {
  const [currentPrompt, setCurrentPrompt] = useState("");
  const aiImageSectionRef = useRef<any>(null);

  // 处理来自灵感组件的提示词使用
  const handleUsePrompt = (prompt: string) => {
    setCurrentPrompt(prompt);
    
    // 滚动到 AI Image Section
    if (aiImageSectionRef.current) {
      aiImageSectionRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
    
    // 如果 AIImageSection 有更新提示词的方法，可以直接调用
    // 这里假设 AIImageSection 会通过 initialPrompt prop 接收提示词
  };

  return (
    <>
      {/* AI功能核心组件 */}
      <div ref={aiImageSectionRef}>
        <AIImageSection initialPrompt={currentPrompt} />
      </div>
      

      
      {/* AI创作灵感展示 */}
      <TextToImageInspiration onUsePrompt={handleUsePrompt} />
      <ImageToImageInspiration onUsePrompt={handleUsePrompt} />
      <MultiImageCreationInspiration onUsePrompt={handleUsePrompt} />
      <VideoGenerationShowcase />
            {/* 热门和趋势内容 */}
      <TrendingNow />
      
      {/* 功能特性展示 */}
      <FeaturesShowcase />

      {/* 定价和常见问题 */}
      {pricing && <Pricing pricing={pricing} />}
      {page.faq && <FAQ section={page.faq} />}
    </>
  );
}
