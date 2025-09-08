"use client";

import React from 'react';
import { toast } from "sonner";
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

interface MultiImageCreationInspirationProps {
  onUsePrompt?: (prompt: string) => void;
}

const MultiImageCreationInspiration = ({ onUsePrompt }: MultiImageCreationInspirationProps) => {

  const inspirationSets = [
    {
      id: 1,
      title: "Multi-Image Creation Inspiration",
      subtitle: "Multi-image Creation Inspiration",
      mainImage: "/images/multi-image-inspiration/mix1.webp",
      thumbnails: [
        "/images/multi-image-inspiration/6b.webp",
        "/images/multi-image-inspiration/3b.webp"
      ],
      prompt: "Change red heart to bouquet",
      resultLabel: "Generation Result"
    },
    {
      id: 2,
      title: "Multi-Image Creation Inspiration",
      subtitle: "Multi-image Creation Inspiration",
      mainImage: "/images/multi-image-inspiration/mix.webp",
      thumbnails: [
        "/images/multi-image-inspiration/girl.webp",
        "/images/multi-image-inspiration/dress.webp",
        "/images/multi-image-inspiration/milk.webp"
      ],
      prompt: "Girl in yellow dress with milk",
      resultLabel: "Generation Result",
      description: "原图：穿着牛仔短裤的女孩和牛奶盒，大腿露出来的女孩穿牛仔短裤"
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
            🎨 多图创作灵感
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            探索多图组合创作的无限可能，让AI理解您的创意意图
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto space-y-12 flex flex-col items-center">
          {inspirationSets.map((set, index) => (
            <div key={set.id} className="w-full max-w-6xl bg-black/50 backdrop-blur-sm border border-white/10 rounded-3xl overflow-hidden hover:border-white/20 transition-all duration-300">

              {/* Content */}
              <div className="p-8 lg:p-10">
                {/* Main Layout - Horizontal Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-6 gap-8 items-center">

                  {/* Left Section - Input Images */}
                  <div className="lg:col-span-2">
                    <div className="grid grid-cols-2 gap-4">
                      {set.thumbnails.map((thumb, thumbIndex) => (
                        <div key={thumbIndex} className="relative aspect-square rounded-xl overflow-hidden bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
                          <Image
                            src={thumb}
                            alt={`Input ${thumbIndex + 1}`}
                            fill
                            className="object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Prompt Display */}
                    <div className="mt-6 bg-gradient-to-r from-gray-800/60 to-gray-700/60 backdrop-blur-sm rounded-xl p-4 border border-gray-600/30">
                      <p className="text-white text-base leading-relaxed">
                        <span className="text-blue-400 font-semibold">Prompt:</span> {set.prompt}
                      </p>
                      {set.description && (
                        <p className="text-gray-300 text-sm mt-3 leading-relaxed">
                          {set.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Middle Section - Arrow Indicator */}
                  <div className="flex justify-center lg:col-span-1">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300">
                      <ArrowRight className="w-8 h-8 text-white" />
                    </div>
                  </div>

                  {/* Right Section - Result */}
                  <div className="lg:col-span-3 relative flex flex-col items-center lg:ml-16">
                    <div className="relative aspect-[3/4] w-full max-w-[280px] rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
                      <Image
                        src={set.mainImage}
                        alt="Generation Result"
                        fill
                        className="object-cover hover:scale-105 transition-transform duration-300"
                      />

                      {/* Result Label */}
                      <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-sm rounded-md px-3 py-1.5 border border-white/10">
                        <span className="text-white text-xs font-semibold">
                          {set.resultLabel}
                        </span>
                      </div>
                    </div>

                    {/* Use Prompt Button */}
                    <button
                      onClick={() => handleUsePrompt(set.prompt)}
                      className="mt-4 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium text-sm transition-all duration-300 hover:scale-105 hover:shadow-md shadow-blue-500/20"
                    >
                      使用提示词
                    </button>
                  </div>
                </div>


              </div>
            </div>
          ))}
        </div>


      </div>
    </section>
  );
};

export default MultiImageCreationInspiration;
