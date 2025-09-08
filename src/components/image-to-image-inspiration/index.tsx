"use client";

import React from 'react';
import { toast } from "sonner";
import DraggableCompare from '@/components/ui/draggable-compare';

interface ImageToImageInspirationProps {
  onUsePrompt?: (prompt: string) => void;
}

const ImageToImageInspiration = ({ onUsePrompt }: ImageToImageInspirationProps) => {

  const inspirationPairs = [
    {
      id: 1,
      beforeSrc: "/images/image-to-image-inspiration/3a.webp",
      afterSrc: "/images/image-to-image-inspiration/3b.webp",
      prompt: "Transform this photo into Ghibli style with soft watercolor textures, warm lighting, and magical atmosphere"
    },
    {
      id: 2,
      beforeSrc: "/images/image-to-image-inspiration/4a.webp",
      afterSrc: "/images/image-to-image-inspiration/4b.webp",
      prompt: "Convert to Ghibli anime style with detailed architecture, soft shadows, and dreamy color palette"
    },
    {
      id: 3,
      beforeSrc: "/images/image-to-image-inspiration/6a.webp",
      afterSrc: "/images/image-to-image-inspiration/6b.webp",
      prompt: "Transform into Ghibli style with natural forest lighting, soft character features, and peaceful atmosphere"
    },
    {
      id: 4,
      beforeSrc: "/images/image-to-image-inspiration/7a.webp",
      afterSrc: "/images/image-to-image-inspiration/7b.webp",
      prompt: "Convert to Ghibli anime style with vibrant sports setting, clear blue sky, and youthful energy"
    },
    {
      id: 5,
      beforeSrc: "/images/image-to-image-inspiration/5a.webp",
      afterSrc: "/images/image-to-image-inspiration/5b.webp",
      prompt: "Transform to Ghibli style with cozy indoor atmosphere, warm lighting, and detailed food elements"
    },
    {
      id: 6,
      beforeSrc: "/images/image-to-image-inspiration/8a.webp",
      afterSrc: "/images/image-to-image-inspiration/8b.webp",
      prompt: "Convert to Ghibli winter style with soft snow textures, warm family moments, and gentle lighting"
    }
  ];



  const handleUsePrompt = (prompt: string) => {
    if (onUsePrompt) {
      onUsePrompt(prompt);
      toast.success("Prompt applied to AI generator!");
      // 滚动到 AI Image Section
      const aiSection = document.querySelector('[data-section="ai-image-section"]');
      if (aiSection) {
        aiSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <section className="py-16 bg-black">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            🖼️ 图片转换灵感
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            看看普通照片如何转换成神奇的吉卜力风格艺术作品
          </p>
        </div>

        {/* Image Pairs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {inspirationPairs.map((pair, index) => (
            <div
              key={pair.id}
              className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden"
            >
              {/* Draggable Compare Component */}
              <div className="p-3">
                <DraggableCompare
                  beforeSrc={pair.beforeSrc}
                  afterSrc={pair.afterSrc}
                  beforeLabel="原照片"
                  afterLabel="吉卜力风格"
                  height="h-96"
                />
              </div>

              {/* Overlay with Actions */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 pointer-events-none">
                <div className="absolute bottom-6 left-6 right-6 flex justify-center pointer-events-auto">
                  <button
                    onClick={() => handleUsePrompt(pair.prompt)}
                    className="px-3 py-1.5 bg-gradient-to-r from-blue-500/90 to-purple-600/90 hover:from-blue-600/90 hover:to-purple-700/90 text-white rounded-md text-xs font-medium backdrop-blur-sm"
                  >
                    使用提示词
                  </button>
                </div>
              </div>






            </div>
          ))}
        </div>


      </div>
    </section>
  );
};

export default ImageToImageInspiration;
