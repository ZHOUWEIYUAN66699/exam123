"use client";

import React from 'react';
import { toast } from "sonner";

interface TextToImageInspirationProps {
  onUsePrompt?: (prompt: string) => void;
}

const TextToImageInspiration = ({ onUsePrompt }: TextToImageInspirationProps) => {

  const inspirationImages = [
    {
      id: 1,
      src: "/images/inspiration/1.webp",
      prompt: "A young mother walking with a baby in a stroller and a border collie dog under blooming cherry blossom trees on a peaceful suburban street, warm spring light, Ghibli-style, soft colors, detailed background, heartwarming atmosphere"
    },
    {
      id: 2,
      src: "/images/inspiration/5.webp",
      prompt: "A surprised girl eating pizza and vegetables at a modern cafe table, holding a phone, casual sweatshirt, cozy indoor setting, Ghibli-style, warm light, detailed food and flowers on the table"
    },
    {
      id: 3,
      src: "/images/inspiration/9.webp",
      prompt: "A girl in a white dress sitting peacefully on a bench under a blooming cherry blossom tree, surrounded by rabbits and squirrels, mountain in the background, lush grass and flowers in the foreground, spring breeze, Ghibli-style anime, tranquil and dreamy atmosphere"
    },
    {
      id: 4,
      src: "/images/inspiration/13.webp",
      prompt: "Children playing and running through thick green grass, only partially visible among the tall blades, lively and carefree, watercolor texture, winding dirt path, Ghibli-style art"
    },
    {
      id: 5,
      src: "/images/inspiration/2.webp",
      prompt: "A dramatic political scene with a blond man in a suit raising his fist while bleeding from the face, surrounded by bodyguards in sunglasses, waving American flag in the background, intense expression, cinematic moment, Ghibli anime style"
    },
    {
      id: 6,
      src: "/images/inspiration/6.webp",
      prompt: "A boy in a winter jacket and knit hat smiling peacefully while looking up at a red lantern in a quiet pine forest, warm sunlight filtering through the trees, calm atmosphere, Ghibli-style anime background"
    },
    {
      id: 7,
      src: "/images/inspiration/10.webp",
      prompt: "A girl in a dark dress with an orange satchel walking along a winding path through a flower field toward a distant house, surrounded by green hills and big fluffy clouds, warm summer day, Ghibli-style anime scenery"
    },
    {
      id: 8,
      src: "/images/inspiration/14.webp",
      prompt: "A yellow camper van emitting thick black smoke in the middle of a vast grass field, under a sky filled with cartoon-like clouds, wide open space, lonely but peaceful mood, Ghibli-style animation"
    },
    {
      id: 9,
      src: "/images/inspiration/3.webp",
      prompt: "A cheerful girl in a yellow floral dress and straw hat waving a scarf, standing on a seaside path under a blue sky, ocean view, wind blowing, summer vibes, joyful expression, Ghibli-style anime art"
    },
    {
      id: 10,
      src: "/images/inspiration/7.webp",
      prompt: "A young boy in a red cap, white shirt, and red shorts standing alone on a tennis court, clear blue sky with soft clouds, suburban houses and trees in background, Ghibli-style art, peaceful sports setting"
    },
    {
      id: 11,
      src: "/images/inspiration/11.webp",
      prompt: "Two children wearing straw hats walking through a vast golden grass field, seen from above, simple composition, soft texture, peaceful and nostalgic atmosphere, Ghibli-style minimalism"
    },
    {
      id: 12,
      src: "/images/inspiration/15.webp",
      prompt: "A boy sitting on top of an old green and cream-colored bus, reading a book under the blue sky with scattered clouds, camping gear beside him, peaceful and reflective, Ghibli-style inspiration"
    },
    {
      id: 13,
      src: "/images/inspiration/4.webp",
      prompt: "A European-style twin-tower cathedral with people walking in the square, lively street market stalls, warm sunny day, soft shading, peaceful townscape, Ghibli-style, slightly nostalgic feel"
    },
    {
      id: 14,
      src: "/images/inspiration/8.webp",
      prompt: "A happy mother in winter clothes holding a smiling baby in a bear-ear snowsuit, snow-covered park with bare trees, clear blue sky, warm family moment, Ghibli-style anime with soft tones"
    },
    {
      id: 15,
      src: "/images/inspiration/12.webp",
      prompt: "A boy with glasses and a girl with a big red bow sitting on a hillside, smiling and talking under a clear blue sky with soft clouds, view of a town below, warm and joyful feeling, Ghibli-style character design"
    },
    {
      id: 16,
      src: "/images/inspiration/16.webp",
      prompt: "Close-up of sunflowers blooming under a bright blue sky, fluffy white clouds in the distance, strong contrast of yellow and blue, vibrant and sunny, Ghibli-style summer scenery"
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
            ✨ Text to Image Inspiration
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Discover amazing prompts and get inspired by beautiful Ghibli-style artwork
          </p>
        </div>

        {/* Image Cards - Masonry Layout */}
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 max-w-7xl mx-auto">
          {inspirationImages.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:border-blue-400/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20 break-inside-avoid mb-4"
            >
              {/* Image */}
              <div className="relative overflow-hidden">
                <img
                  src={item.src}
                  alt={`Ghibli style inspiration ${item.id}`}
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Overlay Content */}
                <div className="absolute inset-0 p-4 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all duration-300">
                  {/* Action Button */}
                  <div className="flex justify-center mt-auto">
                    <button
                      onClick={() => handleUsePrompt(item.prompt)}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500/90 to-purple-600/90 hover:from-blue-600/90 hover:to-purple-700/90 text-white rounded-lg transition-all duration-200 text-sm font-medium backdrop-blur-sm"
                    >
                      使用提示词
                    </button>
                  </div>
                </div>
              </div>

              {/* Prompt Preview */}
              <div className="p-4">
                <p className="text-sm text-gray-300 line-clamp-4 leading-relaxed">
                  {item.prompt}
                </p>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
            </div>
          ))}
        </div>


      </div>
    </section>
  );
};

export default TextToImageInspiration;
