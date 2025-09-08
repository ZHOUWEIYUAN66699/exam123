"use client";

import React from 'react';
import Image from 'next/image';

const FeaturesShowcase = () => {
  const features = [
    {
      icon: "/image11/1.png",
      title: "ChatGPT 4o Model ChatGPT 4o 模型",
      description: "Powerful GPT 4o model that can generate high-quality illustrations based on text and images.",
      descriptionCN: "强大的 GPT 4o 模型，可以根据文字和图像生成高质量的插图。"
    },
    {
      icon: "/image11/2.png",
      title: "Text to Video 文本转视频",
      description: "Generate dynamic videos from text descriptions using advanced veo3 AI video generation technology.",
      descriptionCN: "使用先进的 veo3 AI 视频生成技术从文本描述生成动态视频。"
    },
    {
      icon: "/image11/3.png",
      title: "Image to Video 图片转视频",
      description: "Animate static images into captivating videos with natural movement using veo3 model.",
      descriptionCN: "使用 veo3 模型将静态图像动画化为具有自然动作的迷人视频。"
    },
    {
      icon: "/image11/4.png",
      title: "Multiple Style Support 多种风格支持",
      description: "Support for multiple anime styles including Ghibli, Shinkai, Pixar, and more. Meeting diverse needs.",
      descriptionCN: "支持多种动漫风格，包括吉卜力、新海诚、皮克斯等，满足多样化需求。"
    },
    {
      icon: "/image11/5.png",
      title: "Image Transformation 图像转换",
      description: "Transform ordinary photos into magical artwork through our professional filter technology.",
      descriptionCN: "通过我们专业的滤镜技术，将普通照片变成神奇的艺术品。"
    },
    {
      icon: "/image11/6.png",
      title: "High Quality Output 高质量输出",
      description: "Generate high-resolution images and videos with authentic style elements and detailed backgrounds.",
      descriptionCN: "生成具有真实风格元素和详细背景的高分辨率图像和视频。"
    }
  ];

  return (
    <section id="features" className="py-16 bg-black">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            ✨ 强大功能特性
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            探索我们的 AI 创作工具，体验前所未有的创意可能性
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition-all duration-300 hover:transform hover:scale-105"
            >
              {/* 背景光效 */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* 内容 */}
              <div className="relative z-10">
                {/* 图标 */}
                <div className="mb-4 transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 filter drop-shadow-lg">
                  <Image
                    src={feature.icon}
                    alt={feature.title}
                    width={80}
                    height={80}
                    className="w-20 h-20 object-contain"
                  />
                </div>
                
                {/* 标题 */}
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-300 transition-colors duration-300">
                  {feature.title}
                </h3>
                
                {/* 英文描述 */}
                <p className="text-gray-300 text-sm mb-3 leading-relaxed">
                  {feature.description}
                </p>
                
                {/* 中文描述 */}
                <p className="text-gray-400 text-sm leading-relaxed">
                  {feature.descriptionCN}
                </p>
              </div>

              {/* 装饰性边框 */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>


      </div>
    </section>
  );
};

export default FeaturesShowcase;
