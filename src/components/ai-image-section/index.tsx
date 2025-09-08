"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { redNoteStyleCategories, getStylePrompt, filterStyles } from "@/lib/style-config";
import GenerationCountdown from "@/components/generation-countdown";
import OptimizedImage from "@/components/ui/optimized-image";
import { useSession } from "next-auth/react";

// 背景图片预加载函数
const preloadBackgroundImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
};

// 优化的Badge组件
const Badge = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => {
  return (
    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${className}`}>
      {children}
    </span>
  );
};

interface GeneratedImage {
  id: string;
  url: string;
  originalUrl?: string;
  r2Url?: string; // Cloudflare R2 永久存储URL
  prompt: string;
  style: string;
  aspectRatio: string;
  createdAt: Date;
  downloaded?: boolean;
  fileName?: string;
  fileSize?: number;
}

interface GeneratedVideo {
  id: string;
  url: string;
  prompt: string;
  mode: string;
  aspectRatio: string;
  duration: number;
  createdAt: Date;
  bitmapUrl?: string;
  bitmapGenerated?: boolean;
}

interface AIImageSectionProps {
  initialPrompt?: string;
}

// 轮询异步任务状态的函数，每秒获取一次
const pollAsyncTask = async (sourceUrl: string, taskId: string, maxAttempts: number = 500, onProgress?: (progress: number, message: string) => void): Promise<string> => {
  console.log('🔄 开始轮询异步任务状态:', { sourceUrl, taskId, maxAttempts });

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`📡 轮询尝试 ${attempt}/${maxAttempts}`);

      const response = await fetch(sourceUrl);
      if (!response.ok) {
        console.log(`⚠️ 响应状态: ${response.status}, 等待后重试...`);
        // 显示连接状态
        onProgress?.(5.0, `🔄 连接中... (${attempt}/${maxAttempts})`);
        // 每秒重试一次
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }

      const data = await response.json();
      console.log(`📊 任务状态响应 (尝试 ${attempt}):`, data.content?.substring(0, 200) + '...');

      // 检查内容中是否包含错误信息
      if (data.content) {
        // 检查是否有错误信息
        if (data.content.includes('❌') || data.content.includes('错误') || data.content.includes('失败') || data.content.includes('Error')) {
          console.error('❌ 检测到任务错误:', data.content);

          // 提取具体错误信息
          let errorMessage = '生成过程中出现错误';

          // 尝试提取具体错误信息
          const errorPatterns = [
            /❌\s*([^❌\n]+)/,
            /错误[：:]\s*([^\n]+)/,
            /失败[：:]\s*([^\n]+)/,
            /Error[：:]\s*([^\n]+)/i
          ];

          for (const pattern of errorPatterns) {
            const match = data.content.match(pattern);
            if (match && match[1]) {
              errorMessage = match[1].trim();
              break;
            }
          }

          // 显示错误提示
          toast.error(`生成失败: ${errorMessage}`);
          throw new Error(`任务执行失败: ${errorMessage}`);
        }

        // 检查是否生成完成 - 更宽松的完成检测
        const isCompleted = data.content.includes('✅ 生成完成') ||
                           data.content.includes('生成完成') ||
                           data.content.includes('Generation complete') ||
                           data.content.includes('完成') ||
                           data.content.includes('成功') ||
                           data.content.includes('filesystem.site');

        if (isCompleted) {
          console.log('🎉 检测到任务完成标识');

          // 使用多种方式查找 filesystem.site 图片URL
          let finalImageUrl = '';

          // 方法1: 查找完整的filesystem.site URL
          const filesystemMatch1 = data.content.match(/https:\/\/filesystem\.site\/cdn\/\d+\/[a-zA-Z0-9]+\.png/g);
          if (filesystemMatch1 && filesystemMatch1.length > 0) {
            finalImageUrl = filesystemMatch1[0];
            console.log('✅ 方法1找到 filesystem.site URL:', finalImageUrl);
            return finalImageUrl;
          }

          // 方法2: 更宽松的匹配
          const filesystemMatch2 = data.content.match(/https:\/\/filesystem\.site\/cdn\/[^\\s\\)\\]]+\.png/g);
          if (filesystemMatch2 && filesystemMatch2.length > 0) {
            finalImageUrl = filesystemMatch2[0];
            console.log('✅ 方法2找到 filesystem.site URL:', finalImageUrl);
            return finalImageUrl;
          }

          // 方法3: 查找所有图片URL
          const allImageUrls = data.content.match(/https?:\/\/[^\\s\\)\\]]+\.(jpg|jpeg|png|webp|gif)/gi);
          if (allImageUrls && allImageUrls.length > 0) {
            // 优先选择filesystem.site的URL
            const filesystemUrl = allImageUrls.find((url: string) => url.includes('filesystem.site'));
            if (filesystemUrl) {
              console.log('✅ 方法3找到 filesystem.site URL:', filesystemUrl);
              return filesystemUrl;
            }
            // 如果没有filesystem.site，使用第一个找到的URL
            finalImageUrl = allImageUrls[0];
            console.log('✅ 方法3找到其他图片URL:', finalImageUrl);
            return finalImageUrl;
          }

          console.log('⚠️ 任务完成但未找到图片URL，原始内容:', data.content.substring(0, 500));
          console.log('⚠️ 继续轮询...');
        }

        // 完全基于源头内容提取真实进度信息，不使用任何虚拟进度
        if (data.content.includes('Progress') || data.content.includes('进度')) {
          // 提取 Progress 格式：进度 1.....6......13.....18.....22....26.....31.....35.....39.....44.....48......55.....60.....64......76..[100]
          const progressMatch = data.content.match(/进度\s+(.+?)(?:\n|$)/);
          if (progressMatch) {
            const progressText = progressMatch[1];
            console.log('🔍 原始进度文本:', progressText);

            // 提取所有数字，包括括号内的 [100]
            const allNumbers = progressText.match(/\d+/g);
            if (allNumbers && allNumbers.length > 0) {
              // 使用最后一个数字作为当前进度
              const lastProgress = parseInt(allNumbers[allNumbers.length - 1]);
              const formattedProgress = parseFloat(lastProgress.toFixed(1));
              console.log(`⏳ 进度序列: [${allNumbers.join(', ')}] -> 当前: ${formattedProgress}%`);
              onProgress?.(formattedProgress, `🎨 生成中... ${formattedProgress}%`);
            } else {
              console.log('⏳ 无法从进度文本中提取数字');
              onProgress?.(0, '🎨 生成中...');
            }
          } else {
            // 尝试提取英文Progress格式
            const englishProgressMatch = data.content.match(/Progress[^0-9]*(.+?)(?:\n|$)/);
            if (englishProgressMatch) {
              const progressText = englishProgressMatch[1];
              const allNumbers = progressText.match(/\d+/g);
              if (allNumbers && allNumbers.length > 0) {
                const lastProgress = parseInt(allNumbers[allNumbers.length - 1]);
                const formattedProgress = parseFloat(lastProgress.toFixed(1));
                console.log(`⏳ English Progress序列: [${allNumbers.join(', ')}] -> 当前: ${formattedProgress}%`);
                onProgress?.(formattedProgress, `🎨 生成中... ${formattedProgress}%`);
              }
            } else {
              // 提取中文进度格式
              const progressMatch2 = data.content.match(/进度[：:\s]*(\d+(?:\.\d+)?)/);
              if (progressMatch2) {
                const sourceProgress = parseFloat(progressMatch2[1]);
                const formattedProgress = parseFloat(sourceProgress.toFixed(1));
                console.log(`⏳ 源头中文进度: ${sourceProgress}% -> 显示: ${formattedProgress}%`);
                onProgress?.(formattedProgress, `🎨 生成中... ${formattedProgress}%`);
              } else {
                console.log('⏳ 检测到进度关键词但无法提取数字，显示源头内容');
                onProgress?.(0, data.content.substring(0, 50) + '...');
              }
            }
          }
        } else if (data.content.includes('Queuing') || data.content.includes('排队中')) {
          console.log('⏳ 任务排队中...');
          onProgress?.(0, '⏳ 排队中...');
        } else if (data.content.includes('生成中')) {
          console.log('⏳ 任务生成中...');
          onProgress?.(0, '🎨 生成中...');
        } else if (data.content.includes('处理中') || data.content.includes('执行中')) {
          console.log('⚙️ 任务处理中...');
          onProgress?.(0, '⚙️ 处理中...');
        } else {
          console.log('🔍 显示源头原始状态:', data.content.substring(0, 100));
          onProgress?.(0, data.content.substring(0, 50) + '...');
        }

        // 每秒重试一次
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        console.log('⚠️ 响应中没有content字段，等待后重试...');
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

    } catch (error) {
      console.error(`❌ 轮询尝试 ${attempt} 失败:`, error);

      // 如果是任务执行失败的错误，直接抛出，不再重试
      if (error instanceof Error && error.message.includes('任务执行失败')) {
        throw error;
      }

      if (attempt === maxAttempts) {
        // 显示最终失败提示
        toast.error(`轮询超时: 已尝试 ${maxAttempts} 次仍未完成，请稍后重试`);
        throw new Error(`异步任务轮询失败，已尝试 ${maxAttempts} 次`);
      }
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  // 超时提示
  toast.error(`生成超时: 已轮询 ${maxAttempts} 次仍未完成，请稍后重试`);
  throw new Error(`异步任务超时，已轮询 ${maxAttempts} 次仍未完成`);
};

export default function AIImageSection({ initialPrompt }: AIImageSectionProps) {
  const { data: session, status } = useSession();
  const [userCredits, setUserCredits] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [backgroundImageLoaded, setBackgroundImageLoaded] = useState(false);
  const [prompt, setPrompt] = useState(initialPrompt || "");
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);
  // 保持向后兼容
  const uploadedImage = uploadedImages[0] || null;
  const uploadedImageUrl = uploadedImageUrls[0] || "";
  const [style, setStyle] = useState("ghibli");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [activeTab, setActiveTab] = useState<"text-to-image" | "image-to-image" | "text-to-video" | "image-to-video">("text-to-image");
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [showProgress, setShowProgress] = useState(false);
  const [imageCount, setImageCount] = useState(1);
  const [selectedStyle, setSelectedStyle] = useState("none");
  const [selectedAspectRatio, setSelectedAspectRatio] = useState("1:1");
  const [selectedImageCount, setSelectedImageCount] = useState(1);
  const [selectedColor, setSelectedColor] = useState("vibrant-colors");
  const [selectedComposition, setSelectedComposition] = useState("no-composition");
  const [showStyleModal, setShowStyleModal] = useState(false);
  const [showAspectRatioModal, setShowAspectRatioModal] = useState(false);
  const [showImageCountModal, setShowImageCountModal] = useState(false);
  const [showColorModal, setShowColorModal] = useState(false);
  const [showCompositionModal, setShowCompositionModal] = useState(false);

  const videoDuration = 5; // 固定使用5秒，veo3默认
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);

  // 图片预加载缓存
  const imageCache = useRef(new Map<string, HTMLImageElement>());
  const [exampleImages, setExampleImages] = useState<any[]>([]);

  // 预加载图片函数
  const preloadImage = (src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (imageCache.current.has(src)) {
        resolve();
        return;
      }

      const img = new Image();
      img.onload = () => {
        imageCache.current.set(src, img);
        resolve();
      };
      img.onerror = reject;
      img.src = src;
    });
  };

  // 优化的预加载示例图片函数 - 使用防抖和批量处理
  const preloadExampleImages = useCallback(async () => {
    try {
      // 延迟加载，避免阻塞初始渲染
      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await fetch('/api/list-generated-images');
      const data = await response.json();

      if (data.success && data.images.length > 0) {
        // 只取前3张图片，减少初始加载
        const examples = data.images.slice(0, 3);
        setExampleImages(examples);

        // 分批预加载，避免一次性加载太多
        const batchSize = 1;
        for (let i = 0; i < examples.length; i += batchSize) {
          const batch = examples.slice(i, i + batchSize);
          const preloadPromises = batch.map(async (image: any) => {
            const thumbUrl = `/api/optimized-image?file=${image.fileName}&format=webp&size=thumb`;
            try {
              await preloadImage(thumbUrl);
            } catch (error) {
              // 静默处理预加载错误，不影响主要功能
            }
          });

          await Promise.allSettled(preloadPromises);
          // 小延迟，避免阻塞UI
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }
    } catch (error) {
      // 静默处理错误，不影响主要功能
    }
  }, []);

  // 生成视频位图预览
  const generateVideoBitmap = async (video: GeneratedVideo) => {
    try {
      const response = await fetch('/api/video-to-bitmap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ videoUrl: video.url }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate bitmap');
      }

      const data = await response.json();

      // 更新视频对象，添加位图URL
      setGeneratedVideos(prev =>
        prev.map(v =>
          v.id === video.id
            ? { ...v, bitmapUrl: data.bitmapUrl, bitmapGenerated: true }
            : v
        )
      );

      return data.bitmapUrl;
    } catch (error) {
      console.error('Error generating video bitmap:', error);

      // 使用占位符位图
      const placeholderBitmap = `/api/video-placeholder?type=bitmap&id=${video.id}`;

      setGeneratedVideos(prev =>
        prev.map(v =>
          v.id === video.id
            ? { ...v, bitmapUrl: placeholderBitmap, bitmapGenerated: true }
            : v
        )
      );

      return placeholderBitmap;
    }
  };



  // 图生图只支持标准版，移除版本选择
  const imageToImageVersion = 'standard'; // 固定为标准版
  const [showVersionModal, setShowVersionModal] = useState(false);

  // 使用导入的样式配置 - 缓存以避免重复计算
  const styleCategories = useMemo(() => filterStyles(""), []);

  // 获取用户积分
  useEffect(() => {
    const fetchUserCredits = async () => {
      if (session?.user) {
        try {
          const response = await fetch('/api/get-user-credits', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          const data = await response.json();
          if (data.success) {
            setUserCredits(data.data);
          }
        } catch (error) {
          console.error('Failed to fetch user credits:', error);
        }
      }
    };

    fetchUserCredits();
  }, [session]);

  // 确保组件只在客户端渲染，避免水合错误
  useEffect(() => {
    setIsMounted(true);

    // 立即开始预加载背景图片，提升用户体验
    preloadBackgroundImage('/image.webp')
      .then(() => {
        setBackgroundImageLoaded(true);
        console.log('Background image preloaded successfully');
      })
      .catch((error) => {
        console.error('Background image preload failed:', error);
        // 即使预加载失败，也设置为已加载，避免阻塞UI
        setBackgroundImageLoaded(true);
      });

    // 延迟预加载示例图片，优先保证主要UI渲染
    const timer = setTimeout(() => {
      preloadExampleImages();
    }, 500); // 延迟500ms，让主要UI先渲染完成

    return () => clearTimeout(timer);
  }, [preloadExampleImages]);

  // 监听 initialPrompt 变化
  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  // Function to close all dropdowns
  const closeAllDropdowns = () => {
    setShowStyleModal(false);
    setShowAspectRatioModal(false);
    setShowImageCountModal(false);
    setShowColorModal(false);
    setShowCompositionModal(false);
    setShowVersionModal(false);
  };

  // Function to open a specific dropdown and close others
  const openDropdown = (dropdownName: string) => {
    closeAllDropdowns();
    switch (dropdownName) {
      case 'style':
        setShowStyleModal(true);
        break;
      case 'aspectRatio':
        setShowAspectRatioModal(true);
        break;
      case 'imageCount':
        setShowImageCountModal(true);
        break;
      case 'color':
        setShowColorModal(true);
        break;
      case 'composition':
        setShowCompositionModal(true);
        break;
      case 'version':
        setShowVersionModal(true);
        break;
    }
  };

  // Add click outside handler to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;

      // Check if click is inside any dropdown container
      const isClickInsideDropdown = target.closest('[data-dropdown]');

      // Check if click is inside any modal (for large modals like style selection)
      const isClickInsideModal = target.closest('.fixed.inset-0') &&
                                 !target.classList.contains('fixed');

      // If click is outside any dropdown and not inside a modal content, close all dropdowns
      if (!isClickInsideDropdown && !isClickInsideModal) {
        closeAllDropdowns();
      }
    };

    // Add listener for any open dropdown (not for large modals as they handle their own clicks)
    if (showStyleModal || showAspectRatioModal || showImageCountModal || showColorModal || showCompositionModal || showVersionModal) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showStyleModal, showAspectRatioModal, showImageCountModal, showColorModal, showCompositionModal, showVersionModal]);

  // 当切换标签页时，重置选项为合适的默认值
  useEffect(() => {
    if (activeTab === "image-to-image") {
      // Image to Image 的默认值
      if (!imageToImageAspectRatioOptions.find(r => r.value === selectedAspectRatio)) {
        setSelectedAspectRatio("original");
      }
      if (!imageToImageColorOptions.find(c => c.value === selectedColor)) {
        setSelectedColor("keep-original");
      }
      if (!imageToImageCompositionOptions.find(c => c.value === selectedComposition)) {
        setSelectedComposition("keep-composition");
      }
    } else {
      // Text to Image 的默认值
      if (!aspectRatioOptions.find(r => r.value === selectedAspectRatio)) {
        setSelectedAspectRatio("1:1");
      }
      if (!colorOptions.find(c => c.value === selectedColor)) {
        setSelectedColor("vibrant-colors");
      }
      if (!compositionOptions.find(c => c.value === selectedComposition)) {
        setSelectedComposition("no-composition");
      }
    }
  }, [activeTab]);



  const aspectRatioOptions = [
    { value: "1:1", label: "Square (1:1)" },
    { value: "2:3", label: "Portrait (2:3)" },
    { value: "3:2", label: "Landscape (3:2)" }
  ];

  const imageCountOptions = [
    { value: 1, label: "1 Image" },
    { value: 2, label: "2 Images" },
    { value: 4, label: "4 Images" }
  ];

  // Image to Image 专用选项
  const imageToImageAspectRatioOptions = [
    { value: "original", label: "Keep Original" },
    { value: "1:1", label: "Square (1:1)" },
    { value: "2:3", label: "Portrait (2:3)" },
    { value: "3:2", label: "Landscape (3:2)" }
  ];

  const imageToImageCountOptions = [
    { value: 1, label: "1 Variation" },
    { value: 2, label: "2 Variations" },
    { value: 4, label: "4 Variations" }
  ];

  const imageToImageColorOptions = [
    {
      value: "keep-original",
      label: "Keep Original Colors",
      icon: "🎨"
    },
    {
      value: "enhance-colors",
      label: "Enhance Colors",
      icon: "✨"
    },
    {
      value: "warm-tone",
      label: "Warm Tone",
      icon: "☀️"
    },
    {
      value: "cool-tone",
      label: "Cool Tone",
      icon: "❄️"
    },
    {
      value: "vintage",
      label: "Vintage",
      icon: "📸"
    },
    {
      value: "black-white",
      label: "Black & White",
      icon: "🔳"
    }
  ];

  const imageToImageCompositionOptions = [
    {
      value: "keep-composition",
      label: "Keep Composition",
      icon: "📐"
    },
    {
      value: "enhance-details",
      label: "Enhance Details",
      icon: "🔍"
    },
    {
      value: "artistic-style",
      label: "Artistic Style",
      icon: "🎨"
    },
    {
      value: "background-blur",
      label: "Background Blur",
      icon: "⚪"
    },
    {
      value: "lighting-enhance",
      label: "Enhance Lighting",
      icon: "💡"
    },
    {
      value: "texture-enhance",
      label: "Enhance Texture",
      icon: "🌟"
    }
  ];

  const colorOptions = [
    {
      value: "no-color",
      label: "No Color",
      icon: "🚫"
    },
    {
      value: "warm-colors",
      label: "Warm Colors",
      icon: "☀️"
    },
    {
      value: "cold-colors",
      label: "Cold Colors",
      icon: "❄️"
    },
    {
      value: "soft-colors",
      label: "Soft Colors",
      icon: "🌸"
    },
    {
      value: "vibrant-colors",
      label: "Vibrant Colors",
      icon: "✨"
    },
    {
      value: "pastel-colors",
      label: "Pastel Colors",
      icon: "🎨"
    },
    {
      value: "black-white",
      label: "Black & White",
      icon: "🔳"
    }
  ];

  const compositionOptions = [
    {
      value: "no-composition",
      label: "No Composition",
      icon: "🚫"
    },
    {
      value: "blurry-background",
      label: "Blurry Background",
      icon: "⚪"
    },
    {
      value: "close-up",
      label: "Close-up",
      icon: "🔍"
    },
    {
      value: "wide-angle",
      label: "Wide Angle",
      icon: "📐"
    },
    {
      value: "depth-of-field",
      label: "Depth of Field",
      icon: "📷"
    },
    {
      value: "low-angle",
      label: "Low Angle",
      icon: "⬆️"
    },
    {
      value: "high-angle",
      label: "High Angle",
      icon: "⬇️"
    },
    {
      value: "macro-photography",
      label: "Macro Photography",
      icon: "🔬"
    }
  ];

  // 获取颜色提示词
  const getColorPrompt = (colorValue: string) => {
    switch (colorValue) {
      case "no-color":
        return "monochrome, black and white, grayscale";
      case "warm-colors":
        return "warm colors, warm tones, orange, red, yellow, golden";
      case "cold-colors":
        return "cool colors, cold tones, blue, cyan, purple, icy";
      case "soft-colors":
        return "soft colors, pastel tones, gentle hues, muted colors";
      case "vibrant-colors":
        return "vibrant colors, bright colors, saturated, vivid";
      case "pastel-colors":
        return "pastel colors, soft pastels, light tones, delicate colors";
      case "black-white":
        return "black and white, monochrome, no color";
      default:
        return "";
    }
  };

  // 获取构图提示词
  const getCompositionPrompt = (compositionValue: string) => {
    switch (compositionValue) {
      case "no-composition":
        return "";
      case "blurry-background":
        return "blurry background, bokeh, shallow depth of field";
      case "close-up":
        return "close-up shot, detailed view, intimate framing";
      case "wide-angle":
        return "wide angle shot, expansive view, broad perspective";
      case "depth-of-field":
        return "depth of field, selective focus, background blur";
      case "low-angle":
        return "low angle shot, worm's eye view, looking up";
      case "high-angle":
        return "high angle shot, bird's eye view, looking down";
      case "macro-photography":
        return "macro photography, extreme close-up, fine details";
      default:
        return "";
    }
  };

  const samplePrompts = [
    "A girl in a white dress sitting under cherry blossoms, surrounded by small animals, Studio Ghibli style, warm sunlight",
    "A magical forest with floating islands, waterfalls, and glowing creatures, fantasy art style",
    "A cozy coffee shop in a rainy evening, warm lighting, anime style illustration",
    "A cute cat wearing a wizard hat, sitting on a stack of books, digital art style",
    "A serene mountain landscape at sunset, with a small village in the valley, watercolor style"
  ];



  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    // 检查文件大小
    const oversizedFiles = files.filter(file => file.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      toast.error("File size must be less than 10MB");
      return;
    }

    // 支持多张图片上传
    const newImages = [...uploadedImages, ...files];
    const newImageUrls: string[] = [];

    // 处理每个文件
    let processedCount = 0;
    files.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        newImageUrls.push(e.target?.result as string);
        processedCount++;

        // 当所有文件都处理完成时更新状态
        if (processedCount === files.length) {
          setUploadedImages(newImages);
          setUploadedImageUrls([...uploadedImageUrls, ...newImageUrls]);
          toast.success(`${files.length} image(s) uploaded successfully!`);
        }
      };
      reader.readAsDataURL(file);
    });
  };



  // 处理样式选择的函数
  const handleStyleSelection = async (styleValue: string) => {
    setSelectedStyle(styleValue);
    setShowStyleModal(false);

    // 获取样式信息
    const selectedStyleInfo = styleCategories.flatMap(cat => cat.styles).find(s => s.value === styleValue);
    const styleName = selectedStyleInfo?.label;

    // 如果是文生图模式且不是无样式，将样式图片设置为参考图片
    if (activeTab === "text-to-image" && styleValue !== "none" && selectedStyleInfo?.image) {
      try {
        // 从样式图片URL创建虚拟文件
        const response = await fetch(selectedStyleInfo.image);
        const blob = await response.blob();
        const file = new File([blob], `style-${styleValue}.jpg`, { type: blob.type });

        // 设置为上传的图片
        setUploadedImages([file]);
        setUploadedImageUrls([selectedStyleInfo.image]);

        toast.success(`🎨 已选择 "${styleName}" 样式，点击生成按钮开始创作`);
      } catch (error) {
        console.error('Failed to load style image:', error);
        toast.success(`🎨 已选择 "${styleName}" 样式，点击生成按钮开始创作`);
      }
    } else if (styleValue === "none") {
      // 无样式时清空上传的图片
      setUploadedImages([]);
      setUploadedImageUrls([]);
      toast.success(`🎨 已选择无样式模式，将使用纯文生图`);
    } else {
      // 图生图模式或其他情况
      toast.success(`🎨 已选择 "${styleName}" 样式，点击生成按钮开始创作`);
    }
  };

  // 原来的自动生成逻辑改为手动生成（保留代码以备后用）
  const handleStyleSelectionWithGeneration = async (styleValue: string) => {
    setSelectedStyle(styleValue);
    setShowStyleModal(false);

    // 如果有上传的图片，可以自动生成图片
    if (uploadedImageUrl) {
      setIsGenerating(true);
      setShowProgress(true);
      setProgress(0);
      setProgressMessage("🎨 应用样式中...");
      
      try {
        // 获取样式提示词增强
        const stylePrompt = getStylePrompt(styleValue);
        const colorPrompt = getColorPrompt(selectedColor);
        const compositionPrompt = getCompositionPrompt(selectedComposition);

        // 组合提示词 - 如果没有用户输入的描述，使用样式名称作为基础提示词
        let enhancedPrompt = prompt.trim();
        if (!enhancedPrompt && styleValue) {
          // 如果没有描述词，使用样式名称作为基础提示词
          const styleName = styleCategories.flatMap(cat => cat.styles).find(s => s.value === styleValue)?.label;
          enhancedPrompt = styleName || styleValue;
        }

        if (stylePrompt) {
          enhancedPrompt += `, ${stylePrompt}`;
        }
        if (colorPrompt) {
          enhancedPrompt += `, ${colorPrompt}`;
        }
        if (compositionPrompt) {
          enhancedPrompt += `, ${compositionPrompt}`;
        }

        const formData = new FormData();
        formData.append('prompt', enhancedPrompt);
        formData.append('style', styleValue);
        formData.append('aspectRatio', selectedAspectRatio);
        formData.append('mode', 'image-to-image');
        formData.append('version', imageToImageVersion); // 添加版本参数
        formData.append('color', selectedColor);
        formData.append('composition', selectedComposition);

        // 添加所有上传的图片
        if (uploadedImages.length > 0) {
          formData.append('image', uploadedImages[0]); // 主图片

          // 如果有多张图片，添加额外的图片
          uploadedImages.slice(1).forEach((image, index) => {
            formData.append(`image_${index + 1}`, image);
          });

          // 添加图片数量信息
          formData.append('image_count', uploadedImages.length.toString());
        }

        // 使用新的 /api/gen 端点，支持多模型
        const apiEndpoint = '/api/gen';
        console.log('样式选择：发送请求到:', apiEndpoint);

        const response = await fetch(apiEndpoint, {
          method: 'POST',
          body: formData,
        });

        console.log('样式选择：响应状态:', response.status, response.statusText);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('样式选择：HTTP 错误响应:', errorText);
          let errorMessage = 'Failed to generate image with style';

          // 友好的错误信息处理
          if (response.status === 500) {
            errorMessage = '服务器内部错误，请稍后重试';
          } else if (response.status === 403) {
            errorMessage = '⚠️ API 配额不足，请稍后重试或联系管理员';
          } else if (response.status === 400) {
            errorMessage = '请求参数错误，请检查输入内容';
          } else {
            try {
              const errorData = JSON.parse(errorText);
              if (errorData.error) {
                if (errorData.error.includes('quota') || errorData.error.includes('insufficient_user_quota')) {
                  errorMessage = '⚠️ API 配额不足，请稍后重试或联系管理员';
                } else if (errorData.error.includes('fetch failed')) {
                  errorMessage = '网络连接失败，请检查网络连接后重试';
                } else {
                  errorMessage = errorData.error;
                }
              }
            } catch {
              errorMessage = `HTTP ${response.status}: ${response.statusText}`;
            }
          }

          // 不抛出错误，而是直接处理
          setProgress(0);
          setProgressMessage("❌ 样式应用失败");
          setTimeout(() => {
            setShowProgress(false);
            setProgressMessage("");
          }, 2000);
          toast.error(`❌ ${errorMessage}`);
          return; // 直接返回，不继续执行
        }

        // 获取响应文本并检查
        const responseText = await response.text();
        console.log('样式选择：原始响应文本:', responseText.substring(0, 300) + '...');

        if (!responseText || responseText.trim() === '') {
          console.error('样式选择：服务器返回空响应');
          setProgress(0);
          setProgressMessage("❌ 样式应用失败");
          setTimeout(() => {
            setShowProgress(false);
            setProgressMessage("");
          }, 2000);
          toast.error('❌ 服务器返回空响应，请稍后重试');
          return;
        }

        let data;
        try {
          data = JSON.parse(responseText);
        } catch (parseError) {
          console.error('样式选择：JSON 解析失败:', parseError);
          console.error('样式选择：响应文本:', responseText);
          setProgress(0);
          setProgressMessage("❌ 样式应用失败");
          setTimeout(() => {
            setShowProgress(false);
            setProgressMessage("");
          }, 2000);
          toast.error('❌ 服务器响应格式错误，请稍后重试');
          return;
        }

        console.log('样式选择：解析后的数据:', data);

        if (!data || typeof data !== 'object') {
          console.error('样式选择：响应格式无效');
          setProgress(0);
          setProgressMessage("❌ 样式应用失败");
          setTimeout(() => {
            setShowProgress(false);
            setProgressMessage("");
          }, 2000);
          toast.error('❌ 服务器响应格式无效，请稍后重试');
          return;
        }

        // 检查是否是内容审核失败
        if (data.success === false && data.error && data.error.includes('Content moderation failed')) {
          console.error('样式选择：内容审核失败');
          setProgress(0);
          setProgressMessage("❌ 内容审核失败");
          setTimeout(() => {
            setShowProgress(false);
            setProgressMessage("");
          }, 2000);
          toast.error('❌ 内容审核失败：请尝试修改提示词后重试');
          return;
        }

        if (!data.success) {
          // 提供更友好的错误信息
          let errorMessage = data.error || 'Image generation failed';

          // 检查是否是配额不足错误
          if (errorMessage.includes('quota failed') || errorMessage.includes('insufficient_user_quota')) {
            errorMessage = '⚠️ API 配额不足，请稍后重试或联系管理员';
          } else if (errorMessage.includes('fetch failed')) {
            errorMessage = '网络连接失败，请检查网络连接后重试';
          } else if (errorMessage.includes('Empty response')) {
            errorMessage = '服务器返回空响应，请稍后重试';
          } else if (errorMessage.includes('Invalid JSON')) {
            errorMessage = '服务器响应格式错误，请稍后重试';
          } else if (errorMessage.includes('API request failed')) {
            // 解析详细错误信息
            try {
              const details = JSON.parse(data.details || '{}');
              if (details.error && details.error.message) {
                if (details.error.message.includes('quota')) {
                  errorMessage = '⚠️ API 配额不足，请稍后重试或联系管理员';
                } else {
                  errorMessage = `API 错误: ${details.error.message}`;
                }
              }
            } catch (parseError) {
              // 如果解析失败，使用通用错误信息
              errorMessage = 'API 请求失败，请稍后重试';
            }
          }

          // 不抛出错误，而是直接处理
          setProgress(0);
          setProgressMessage("❌ 样式应用失败");
          setTimeout(() => {
            setShowProgress(false);
            setProgressMessage("");
          }, 2000);
          toast.error(`❌ ${errorMessage}`);
          return; // 直接返回，不继续执行
        }

        // 处理异步gpt-4o-image-async响应 - 使用source_url
        let imageUrl = '';

        if (data.isAsyncGeneration && data.sourceUrl) {
          // 异步生成：需要轮询检查任务状态
          console.log('🔄 样式选择：异步生成，开始轮询任务状态');
          console.log('- 任务ID:', data.taskId);
          console.log('- 源URL:', data.sourceUrl);

          // 轮询检查任务状态，直到获取到最终图片URL
          imageUrl = await pollAsyncTask(data.sourceUrl, data.taskId, 500, (progress, message) => {
            setProgress(progress);
            setProgressMessage(message);
          });
          console.log('✅ 样式选择：异步生成，获取到最终图片URL:', imageUrl);
        } else if (data.extractedImageUrl) {
          // 同步生成：使用 extractedImageUrl
          imageUrl = data.extractedImageUrl;
          console.log('样式选择：同步生成，使用 extractedImageUrl:', data.extractedImageUrl);
        } else {
          console.error('样式选择：没有找到有效的图片URL!');
        }

        // 如果服务器端没有提取到，尝试客户端解析
        if (!imageUrl) {
          console.log('样式选择：服务器端未提取到图像URL，尝试客户端解析...');
          try {
            const apiResponse = typeof data.data === 'string' ? JSON.parse(data.data) : data.data;

            if (apiResponse && apiResponse.choices && apiResponse.choices[0] && apiResponse.choices[0].message) {
              const content = apiResponse.choices[0].message.content;

              // 查找图像URL
              const imageUrlMatch = content.match(/https?:\/\/[^\s\)\]\}\"\']+\.(jpg|jpeg|png|webp|gif)/i);
              if (imageUrlMatch) {
                imageUrl = imageUrlMatch[0];
                console.log('样式选择：客户端找到图像URL:', imageUrl);
              }
            }
          } catch (parseError) {
            console.error('样式选择：客户端解析图像URL失败:', parseError);
          }
        } else {
          console.log('样式选择：使用服务器端提取的图像URL:', imageUrl);
        }

        if (!imageUrl) {
          console.error('样式选择：完整响应数据:', data);
          throw new Error('No image URL found in response');
        }

        // 添加生成的图片到结果中
        const newImage = {
          id: `${Date.now()}-style-${styleValue}`,
          url: imageUrl,
          originalUrl: data.isAsyncGeneration ? data.sourceUrl : (data.extractedImageUrl || imageUrl), // 保存原始URL
          r2Url: '', // 不再使用 R2 URL
          prompt: prompt,
          style: styleValue,
          aspectRatio: selectedAspectRatio,
          createdAt: new Date(),
          downloaded: false,
          fileName: `generated-image-${Date.now()}.png`,
          fileSize: 0
        };

        setGeneratedImages(prev => [newImage, ...prev]);

        // 预加载图片以提升显示速度
        if (data.imageUrl) {
          preloadImage(data.imageUrl).catch(console.error);
        }

        setProgress(100);
        setProgressMessage("✅ 样式应用完成!");

        setTimeout(() => {
          setShowProgress(false);
          setProgress(0);
          setProgressMessage("");
        }, 1500);

        const styleName = styleCategories.flatMap(cat => cat.styles).find(s => s.value === styleValue)?.label;
        toast.success(`🎨 已成功应用 "${styleName}" 样式并生成图片！`);
        
      } catch (error) {
        console.error('Style application error:', error);
        setProgress(0);
        setProgressMessage("❌ 样式应用失败");
        
        setTimeout(() => {
          setShowProgress(false);
          setProgressMessage("");
        }, 2000);
        
        toast.error(`❌ ${error instanceof Error ? error.message : "样式应用失败，请稍后重试"}`);
      } finally {
        setIsGenerating(false);
      }
    } else {
      // 如果没有上传图片，只是选择样式
      const styleName = styleCategories.flatMap(cat => cat.styles).find(s => s.value === styleValue)?.label;
      toast.success(`🎨 已选择 "${styleName}" 样式`);
    }
  };

  // 提示词过滤函数
  const filterPrompt = (text: string): string => {
    // 过滤不当内容的关键词列表
    const bannedWords = [
      'nude', 'naked', 'sex', 'porn', 'violence', 'blood', 'kill', 'death',
      '裸体', '色情', '暴力', '血腥', '杀死', '死亡', '自杀', '恐怖',
      'nsfw', 'adult', 'explicit', 'gore', 'weapon', 'gun', 'knife',
      '武器', '枪', '刀', '毒品', 'drug', 'cocaine', 'marijuana'
    ];

    const lowerText = text.toLowerCase();
    const containsBannedWord = bannedWords.some(word => lowerText.includes(word.toLowerCase()));

    if (containsBannedWord) {
      return '';
    }

    return text;
  };

  const generateImage = async () => {
    console.log('🚀 开始生成图片，当前标签页:', activeTab, '选择的样式:', selectedStyle);

    // 确定当前要使用的图片列表
    let currentImages: File[] = [];

    if (activeTab === "text-to-image") {
      // 文生图模式：需要文字描述
      if (!prompt.trim()) {
        toast.error("Please enter a description for your image");
        return;
      }

      // 过滤提示词
      const filteredPrompt = filterPrompt(prompt);
      if (!filteredPrompt) {
        toast.error("Your prompt contains inappropriate content. Please modify it.");
        return;
      }

      // 如果选择了样式且不是无样式，加载样式图片
      if (selectedStyle !== "none") {
        const selectedStyleInfo = styleCategories.flatMap(cat => cat.styles).find(s => s.value === selectedStyle);
        if (selectedStyleInfo?.image) {
          try {
            const response = await fetch(selectedStyleInfo.image);
            const blob = await response.blob();
            const file = new File([blob], `style-${selectedStyle}.jpg`, { type: blob.type });
            currentImages = [file];
            // 更新状态用于UI显示
            setUploadedImages([file]);
            setUploadedImageUrls([selectedStyleInfo.image]);
            console.log('🔍 有样式模式：加载样式图片，currentImages长度:', currentImages.length);
          } catch (error) {
            console.error('Failed to load style image:', error);
            toast.error("Failed to load style image, please select style again");
            return;
          }
        }
      }
      // 无样式时，使用纯文生图模式
      else {
        currentImages = [];
        // 清空状态用于UI显示
        setUploadedImages([]);
        setUploadedImageUrls([]);
        console.log('🔍 无样式模式：使用纯文生图，currentImages长度:', currentImages.length);
      }
    } else {
      // 图生图模式：只需要上传图片，文字可选
      if (uploadedImages.length === 0) {
        toast.error("Please upload at least one image first");
        return;
      }

      // 使用当前上传的图片
      currentImages = [...uploadedImages];

      // 如果有提示词，也需要过滤
      if (prompt.trim()) {
        const filteredPrompt = filterPrompt(prompt);
        if (!filteredPrompt) {
          toast.error("Your prompt contains inappropriate content. Please modify it.");
          return;
        }
      }
    }

    setIsGenerating(true);
    setShowProgress(true);
    setProgress(0);
    setProgressMessage("🕐 排队中...");

    // 模拟GPT-4o-image的生成进度
    const progressSteps = [
      { progress: 5, message: "🕐 排队中..." },
      { progress: 15, message: "⚡ 开始生成..." },
      { progress: 25, message: "🎨 分析提示词..." },
      { progress: 40, message: "🖼️ 构建图像..." },
      { progress: 55, message: "🏃‍ 渲染中..." },
      { progress: 70, message: "✨ 优化细节..." },
      { progress: 85, message: "🎯 最终处理..." },
      { progress: 95, message: "📸 即将完成..." }
    ];

    // 启动进度模拟
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        const nextStep = progressSteps.find(step => step.progress > prev);
        if (nextStep) {
          setProgressMessage(nextStep.message);
          return nextStep.progress;
        }
        return prev;
      });
    }, 15000); // 每15秒更新一次进度，8步骤约120秒

    try {
      // 获取样式提示词增强
      const stylePrompt = getStylePrompt(selectedStyle);
      const colorPrompt = getColorPrompt(selectedColor);
      const compositionPrompt = getCompositionPrompt(selectedComposition);

      // 组合提示词
      let enhancedPrompt = prompt;
      if (stylePrompt) {
        enhancedPrompt += `, ${stylePrompt}`;
      }
      if (colorPrompt) {
        enhancedPrompt += `, ${colorPrompt}`;
      }
      if (compositionPrompt) {
        enhancedPrompt += `, ${compositionPrompt}`;
      }

      // 准备表单数据
      const formData = new FormData();

      // 根据当前要使用的图片决定模式
      const hasImages = currentImages.length > 0;
      const actualMode = hasImages ? 'image-to-image' : 'text-to-image';

      console.log(`🔍 生成模式: ${actualMode}, 图片数量: ${currentImages.length}, 样式: ${selectedStyle}`);

      formData.append('mode', actualMode);

      if (actualMode === 'image-to-image') {
        formData.append('version', imageToImageVersion);
      } else {
        formData.append('version', 'standard'); // 文生图使用标准版本
      }

      if (activeTab === "text-to-image") {
        // 文生图模式：增强提示词以生成彩色图像
        formData.append('prompt', `${enhancedPrompt}, colorful, vibrant colors, high quality`);
      } else {
        // 图生图模式：使用原始提示词
        formData.append('prompt', enhancedPrompt);
      }

      formData.append('style', selectedStyle);
      formData.append('aspectRatio', selectedAspectRatio);
      formData.append('color', selectedColor);
      formData.append('composition', selectedComposition);

      // 只有在有图片时才添加图片
      if (hasImages) {
        formData.append('image', currentImages[0]); // 主图片

        // 如果有多张图片，添加额外的图片
        currentImages.slice(1).forEach((image, index) => {
          formData.append(`image_${index + 1}`, image);
        });

        // 添加图片数量信息
        formData.append('image_count', currentImages.length.toString());
      }

      // 生成多张图片
      const imagePromises = Array.from({ length: selectedImageCount }, async (_, i) => {
        try {
          // 为每个请求创建新的FormData
          const requestFormData = new FormData();

          // 根据是否有图片决定模式
          requestFormData.append('mode', actualMode);
          if (actualMode === 'image-to-image') {
            requestFormData.append('version', imageToImageVersion);
          } else {
            requestFormData.append('version', 'standard');
          }

          if (activeTab === "text-to-image") {
            // 文生图模式：增强提示词以生成彩色图像
            requestFormData.append('prompt', `${enhancedPrompt}, colorful, vibrant colors, high quality`);
          } else {
            // 图生图模式：使用原始提示词
            requestFormData.append('prompt', enhancedPrompt);
          }

          requestFormData.append('style', selectedStyle);
          requestFormData.append('aspectRatio', selectedAspectRatio);
          requestFormData.append('color', selectedColor);
          requestFormData.append('composition', selectedComposition);

          // 只有在图生图模式时才添加图片
          if (actualMode === 'image-to-image' && currentImages.length > 0) {
            requestFormData.append('image', currentImages[0]); // 主图片

            // 如果有多张图片，添加额外的图片
            currentImages.slice(1).forEach((image, index) => {
              requestFormData.append(`image_${index + 1}`, image);
            });

            // 添加图片数量信息
            requestFormData.append('image_count', currentImages.length.toString());
          }

          // 使用新的多模态 API 端点
          const apiEndpoint = '/api/gen';
          console.log('发送请求到:', apiEndpoint);
          console.log('请求参数:', Array.from(requestFormData.entries()));

          const response = await fetch(apiEndpoint, {
            method: 'POST',
            body: requestFormData,
          });

          console.log('响应状态:', response.status, response.statusText);
          console.log('响应头:', Object.fromEntries(response.headers.entries()));

          if (!response.ok) {
            const errorText = await response.text();
            console.error('HTTP 错误响应:', errorText);
            let errorMessage = '图片生成失败';
            try {
              const errorData = JSON.parse(errorText);
              errorMessage = errorData.error || errorMessage;

              // 提供更友好的错误信息
              if (errorMessage.includes('Async image generation failed')) {
                errorMessage = '异步图片生成失败，请稍后重试';
              } else if (errorMessage.includes('insufficient_user_quota')) {
                errorMessage = 'API配额不足，请充值后重试';
              } else if (errorMessage.includes('safety system')) {
                errorMessage = '内容被安全系统拒绝，请使用更温和的描述';
              }
            } catch {
              errorMessage = `服务器错误 (${response.status}): ${response.statusText}`;
            }
            throw new Error(errorMessage);
          }

          // 获取响应文本并检查
          const responseText = await response.text();
          console.log('原始响应文本:', responseText.substring(0, 500) + '...');

          if (!responseText || responseText.trim() === '') {
            throw new Error('Server returned empty response');
          }

          let data;
          try {
            data = JSON.parse(responseText);
          } catch (parseError) {
            console.error('JSON 解析失败:', parseError);
            console.error('响应文本:', responseText);
            throw new Error('服务器响应格式错误，请稍后重试');
          }

          console.log('解析后的数据:', data);

          if (!data || typeof data !== 'object') {
            throw new Error('服务器响应格式无效，请稍后重试');
          }

          // 检查是否是内容审核失败
          if (data.success === false && data.error && data.error.includes('Content moderation failed')) {
            throw new Error('内容审核失败：请尝试修改提示词后重试');
          }

          if (!data.success) {
            // 提供更友好的错误信息
            let errorMessage = data.error || 'API request failed';

            // 检查是否是配额不足错误
            if (errorMessage.includes('quota failed') || errorMessage.includes('insufficient_user_quota')) {
              errorMessage = '⚠️ API 配额不足，请稍后重试或联系管理员';
            } else if (errorMessage.includes('fetch failed')) {
              errorMessage = '网络连接失败，请检查网络连接后重试';
            } else if (errorMessage.includes('Empty response')) {
              errorMessage = '服务器返回空响应，请稍后重试';
            } else if (errorMessage.includes('Invalid JSON')) {
              errorMessage = '服务器响应格式错误，请稍后重试';
            } else if (errorMessage.includes('API request failed')) {
              // 解析详细错误信息
              try {
                const details = JSON.parse(data.details || '{}');
                if (details.error && details.error.message) {
                  if (details.error.message.includes('quota')) {
                    errorMessage = '⚠️ API 配额不足，请稍后重试或联系管理员';
                  } else {
                    errorMessage = `API 错误: ${details.error.message}`;
                  }
                }
              } catch (parseError) {
                // 如果解析失败，使用通用错误信息
                errorMessage = 'API 请求失败，请稍后重试';
              }
            }

            throw new Error(errorMessage);
          }

          // 处理异步gpt-4o-image-async响应 - 使用source_url
          let imageUrl = '';

          console.log('🔍 图片URL选择逻辑:');
          console.log('- data.isAsyncGeneration:', data.isAsyncGeneration);
          console.log('- data.sourceUrl:', data.sourceUrl);
          console.log('- data.extractedImageUrl:', data.extractedImageUrl);

          if (data.isAsyncGeneration && data.sourceUrl) {
            // 异步生成：需要轮询检查任务状态
            console.log('🔄 异步生成：开始轮询任务状态');
            console.log('- 任务ID:', data.taskId);
            console.log('- 源URL:', data.sourceUrl);

            // 轮询检查任务状态，直到获取到最终图片URL
            imageUrl = await pollAsyncTask(data.sourceUrl, data.taskId, 500, (progress, message) => {
              setProgress(progress);
              setProgressMessage(message);
            });
            console.log('✅ 异步生成：获取到最终图片URL:', imageUrl);
          } else if (data.extractedImageUrl) {
            // 同步生成：使用 extractedImageUrl
            imageUrl = data.extractedImageUrl;
            console.log('✅ 同步生成：使用 extractedImageUrl:', data.extractedImageUrl);
          } else {
            console.error('❌ 没有找到有效的图片URL!');
          }

          console.log('- 最终选择的imageUrl:', imageUrl);

          // 如果服务器端没有提取到，尝试客户端解析
          if (!imageUrl) {
            console.log('服务器端未提取到图像URL，尝试客户端解析...');
            try {
              const apiResponse = typeof data.data === 'string' ? JSON.parse(data.data) : data.data;

              if (apiResponse && apiResponse.choices && apiResponse.choices[0] && apiResponse.choices[0].message) {
                const content = apiResponse.choices[0].message.content;
                console.log('消息内容:', content);

                // 查找图像URL（支持多种格式）
                const imageUrlMatch = content.match(/https?:\/\/[^\s\)\]\}\"\']+\.(jpg|jpeg|png|webp|gif)/i);
                if (imageUrlMatch) {
                  imageUrl = imageUrlMatch[0];
                  console.log('客户端找到图像URL:', imageUrl);
                }

                // 如果没找到图像URL，尝试查找其他格式
                if (!imageUrl) {
                  const urlMatch = content.match(/https?:\/\/[^\s\)\]\}\"\']+/i);
                  if (urlMatch) {
                    imageUrl = urlMatch[0];
                    console.log('客户端找到URL:', imageUrl);
                  }
                }
              }
            } catch (parseError) {
              console.error('客户端解析图像URL失败:', parseError);
            }
          } else {
            console.log('使用服务器端提取的图像URL:', imageUrl);
          }

          if (!imageUrl) {
            console.error('完整响应数据:', data);
            throw new Error('No image URL found in response');
          }

          const newImage = {
            id: `${Date.now()}-${i}-${Math.random().toString(36).substring(2, 11)}`,
            url: imageUrl,
            originalUrl: data.isAsyncGeneration ? data.sourceUrl : (data.extractedImageUrl || imageUrl), // 保存原始URL
            r2Url: '', // 不再使用 R2 URL
            prompt: prompt,
            style: selectedStyle,
            aspectRatio: selectedAspectRatio,
            createdAt: new Date(),
            downloaded: false,
            fileName: `generated-image-${Date.now()}.png`,
            fileSize: 0
          };

          console.log('🖼️ 创建新图片对象:', {
            id: newImage.id,
            url: newImage.url,
            originalUrl: newImage.originalUrl,
            urlLength: newImage.url.length,
            urlType: newImage.url.includes('filesystem.site') ? 'Filesystem.site' :
                     newImage.url.includes('videos.openai.com') ? 'OpenAI Videos' : 'Unknown'
          });

          return newImage;
        } catch (error) {
          console.error(`Error generating image ${i + 1}:`, error);
          // 不抛出错误，而是返回错误信息，让 Promise.allSettled 处理
          throw new Error(`图片 ${i + 1} 生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
      });

      // 等待所有图片生成完成
      try {
        const newImages = await Promise.all(imagePromises);

        // 清理进度状态
        clearInterval(progressInterval);
        setProgress(100);
        setProgressMessage("✅ 生成完成!");

        setTimeout(() => {
          setShowProgress(false);
          setProgress(0);
          setProgressMessage("");
        }, 1500);

        console.log('📝 更新生成的图片状态:');
        console.log('- 新图片数量:', newImages.length);
        console.log('- 新图片详情:', newImages.map(img => ({
          id: img.id,
          url: img.url.substring(0, 50) + '...',
          urlType: img.url.includes('filesystem.site') ? 'Filesystem.site' :
                   img.url.includes('videos.openai.com') ? 'OpenAI Videos' : 'Unknown'
        })));

        setGeneratedImages(prev => {
          const updated = [...newImages, ...prev];
          console.log('📝 状态更新后总图片数量:', updated.length);
          return updated;
        });

        // 清除提示词
        setPrompt("");

        toast.success(`🎉 Successfully generated ${selectedImageCount} image${selectedImageCount > 1 ? 's' : ''}!`);
      } catch (error) {
        // 如果有部分成功，显示部分结果
        const settledPromises = await Promise.allSettled(imagePromises);
        const successfulImages = settledPromises
          .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
          .map(result => result.value);

        if (successfulImages.length > 0) {
          // 清理进度状态
          clearInterval(progressInterval);
          setProgress(100);
          setProgressMessage("✅ 部分完成!");

          setTimeout(() => {
            setShowProgress(false);
            setProgress(0);
            setProgressMessage("");
          }, 1500);

          setGeneratedImages(prev => [...successfulImages, ...prev]);
          toast.success(`✅ Generated ${successfulImages.length} out of ${selectedImageCount} images successfully!`);
        }

        const failedCount = selectedImageCount - successfulImages.length;
        if (failedCount > 0) {
          console.error('Image generation error:', error);
          toast.error(`❌ Failed to generate ${failedCount} image${failedCount > 1 ? 's' : ''}. ${error instanceof Error ? error.message : 'Please try again.'}`);
        }
      }
    } catch (error) {
      console.error('Image generation error:', error);

      // 清理进度状态
      clearInterval(progressInterval);
      setProgress(0);
      setProgressMessage("❌ 生成失败");

      setTimeout(() => {
        setShowProgress(false);
        setProgressMessage("");
      }, 2000);

      toast.error(`❌ ${error instanceof Error ? error.message : "Failed to generate image. Please try again."}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateVideo = async () => {
    if ((activeTab === "text-to-video" || activeTab === "image-to-video") && !prompt.trim()) {
      toast.error("Please enter a description for your video");
      return;
    }

    if (activeTab === "image-to-video" && !uploadedImageUrl) {
      toast.error("Please upload an image first");
      return;
    }

    // 检查登录和积分（视频生成需要5积分）
    if (!session?.user) {
      toast.error("请先登录才能生成视频");
      return;
    }

    if (userCredits === null || userCredits < 5) {
      toast.error("生成视频需要 5 积分，您当前积分不足");
      return;
    }

    setIsGenerating(true);
    setShowProgress(true);
    setProgress(0);
    setProgressMessage("🎬 准备生成视频...");

    // 视频生成进度步骤
    const progressSteps = [
      { progress: 5, message: "🎬 准备生成视频..." },
      { progress: 15, message: "⚡ 初始化模型..." },
      { progress: 25, message: "🎨 分析提示词..." },
      { progress: 40, message: "🎥 生成视频帧..." },
      { progress: 60, message: "🎞️ 渲染动画..." },
      { progress: 75, message: "✨ 优化效果..." },
      { progress: 90, message: "🎯 最终处理..." },
      { progress: 95, message: "📹 即将完成..." }
    ];

    // 启动进度模拟
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        const nextStep = progressSteps.find(step => step.progress > prev);
        if (nextStep) {
          setProgressMessage(nextStep.message);
          return nextStep.progress;
        }
        return prev;
      });
    }, 15000); // 每15秒更新一次进度，8步骤约120秒

    try {
      // 准备表单数据
      const formData = new FormData();
      formData.append('prompt', prompt);
      formData.append('mode', activeTab);
      formData.append('aspectRatio', selectedAspectRatio);
      formData.append('duration', videoDuration.toString());

      // 如果是图片转视频模式，添加上传的图片
      if (activeTab === "image-to-video" && videoFileInputRef.current?.files?.[0]) {
        formData.append('image', videoFileInputRef.current.files[0]);
      }

      const response = await fetch('/api/generate-video', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'Failed to generate video';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (!data.success || !data.videoUrl) {
        throw new Error('Invalid response from server');
      }

      // 清理进度状态
      clearInterval(progressInterval);
      setProgress(100);
      setProgressMessage("✅ 视频生成完成!");

      setTimeout(() => {
        setShowProgress(false);
        setProgress(0);
        setProgressMessage("");
      }, 1500);

      const newVideo: GeneratedVideo = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        url: data.videoUrl,
        prompt: prompt,
        mode: activeTab,
        aspectRatio: selectedAspectRatio,
        duration: videoDuration,
        createdAt: new Date()
      };

      setGeneratedVideos(prev => [newVideo, ...prev]);

      // 自动生成位图预览
      setTimeout(() => {
        generateVideoBitmap(newVideo);
      }, 1000);

      // 清除提示词
      setPrompt("");

      toast.success("🎉 Video generated successfully!");

    } catch (error) {
      console.error('Video generation error:', error);

      // 清理进度状态
      clearInterval(progressInterval);
      setProgress(0);
      setProgressMessage("❌ 生成失败");

      setTimeout(() => {
        setShowProgress(false);
        setProgressMessage("");
      }, 2000);

      toast.error(`❌ ${error instanceof Error ? error.message : "Failed to generate video. Please try again."}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVideoImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB");
        return;
      }

      setUploadedImages([file]);
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImageUrls([e.target?.result as string]);
      };
      reader.readAsDataURL(file);
      toast.success("Image uploaded successfully!");
    }
  };

  const downloadImage = async (url: string, filename: string) => {
    try {
      // 确保URL是完整的
      const fullUrl = url.startsWith('/') ? `${window.location.origin}${url}` : url;
      console.log('📥 下载图片:', fullUrl);

      // 尝试直接下载
      try {
        const response = await fetch(fullUrl);
        if (!response.ok) {
          throw new Error(`下载失败: ${response.status} ${response.statusText}`);
        }

        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
        toast.success("✅ 图片下载成功!");
      } catch (fetchError) {
        console.warn('直接下载失败，尝试代理下载:', fetchError);

        // 如果直接下载失败（可能是跨域问题），尝试通过服务器代理下载
        const proxyResponse = await fetch('/api/download-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: fullUrl,
            filename: filename
          })
        });

        if (!proxyResponse.ok) {
          throw new Error(`代理下载失败: ${proxyResponse.status} ${proxyResponse.statusText}`);
        }

        const blob = await proxyResponse.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
        toast.success("✅ 图片下载成功（通过代理）!");
      }
    } catch (error) {
      console.error('❌ 下载错误:', error);
      toast.error(`❌ 下载失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  };

  const copyPrompt = (promptText: string) => {
    navigator.clipboard.writeText(promptText);
    toast.success("Prompt copied to clipboard!");
  };

  // 防止水合错误：确保组件只在客户端完全挂载后渲染
  if (!isMounted) {
    return null;
  }

  // 如果组件还未挂载，显示全黑背景实现秒开
  if (!isMounted) {
    return (
      <section className="min-h-screen bg-black relative">
        {/* 预渲染主要结构，避免布局跳动 */}
        <div className="relative z-10">
          <div className="container mx-auto px-4 pt-20">
            <div className="text-center mb-12">
              <div className="h-12 bg-white/10 rounded mb-4 animate-pulse"></div>
              <div className="h-6 bg-white/10 rounded max-w-2xl mx-auto mb-4 animate-pulse"></div>
            </div>
            <div className="max-w-4xl mx-auto">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
                <div className="animate-pulse">
                  <div className="h-12 bg-white/10 rounded mb-6"></div>
                  <div className="h-32 bg-white/10 rounded mb-6"></div>
                  <div className="flex gap-2 mb-6">
                    <div className="h-10 w-20 bg-white/10 rounded"></div>
                    <div className="h-10 w-20 bg-white/10 rounded"></div>
                    <div className="h-10 w-20 bg-white/10 rounded"></div>
                  </div>
                  <div className="h-12 bg-white/10 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="pt-0 pb-16 min-h-screen relative"
      data-section="ai-image-section"
    >
      {/* 背景图片层 - 只覆盖header和当前AI Image Section组件 */}
      <div
        className={`absolute left-0 right-0 bg-cover bg-center bg-no-repeat -z-20 transition-opacity duration-1000 ${
          backgroundImageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage: 'url(/image.webp)',
          top: '-60px', // 向上扩展60px以覆盖header组件
          height: 'calc(100% + 60px)' // header高度 + 当前组件高度
        }}
      ></div>
      {/* 背景占位符 - 在图片加载前显示 */}
      {!backgroundImageLoaded && (
        <div
          className="absolute left-0 right-0 bg-gradient-to-b from-gray-900 via-gray-800 to-black -z-20"
          style={{
            top: '-60px',
            height: 'calc(100% + 60px)'
          }}
        ></div>
      )}
      {/* 多层渐变遮罩 - 只覆盖当前组件内容区域 */}
      <div className="absolute inset-0 -z-10">
        {/* 主渐变层 - 缓慢过渡但底部更深 */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent from-0% via-transparent via-15% via-black/5 via-35% via-black/15 via-55% via-black/30 via-70% via-black/50 via-80% via-black/70 via-90% to-black/90 to-100%"></div>
        {/* 底部加强层 - 强化底部黑色 */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent from-0% via-transparent via-60% via-black/10 via-75% via-black/25 via-85% via-black/40 via-92% to-black/60 to-100%"></div>
        {/* 边缘强化层 - 确保底部足够深 */}
        <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black/50 via-black/30 via-40% via-black/15 via-70% to-transparent"></div>
        {/* 最底部强化 */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/40 via-black/20 via-60% to-transparent"></div>
      </div>
      {/* 内容层 */}
      <div className="relative z-10">
      <div className="container mx-auto px-4 pt-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 text-white">
            🧸 AI Art Studio
          </h2>
          <p className="text-white/90 max-w-2xl mx-auto text-lg">
            Transform Text and Photos into Comic Illustrations & Videos
          </p>
          <div className="flex justify-center gap-2 mt-4 flex-wrap">
            <span className="px-3 py-1 bg-white/20 text-white border border-white/30 rounded-full text-sm">
              文生图: gpt-4o-image
            </span>
            <span className="px-3 py-1 bg-white/20 text-white border border-white/30 rounded-full text-sm">
              图生图: gpt-4o-image-async
            </span>
            <span className="px-3 py-1 bg-white/20 text-white border border-white/30 rounded-full text-sm">
              视频: veo3
            </span>
          </div>


        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/20">
            {/* Tab Navigation */}
            <div className="flex gap-1 mb-6 bg-white/10 rounded-lg p-1">
              <button
                onClick={() => setActiveTab("text-to-image")}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === "text-to-image"
                    ? "bg-white text-gray-900"
                    : "text-white/80 hover:text-white"
                }`}
              >
                Text to Image
              </button>
              <button
                onClick={() => setActiveTab("image-to-image")}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all relative ${
                  activeTab === "image-to-image"
                    ? "bg-white text-gray-900"
                    : "text-white/80 hover:text-white"
                }`}
              >
                Image to Image
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  HOT
                </span>
              </button>
              <button
                onClick={() => setActiveTab("text-to-video")}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === "text-to-video"
                    ? "bg-white text-gray-900"
                    : "text-white/80 hover:text-white"
                }`}
              >
                Text to Video
              </button>
              <button
                onClick={() => setActiveTab("image-to-video")}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all relative ${
                  activeTab === "image-to-video"
                    ? "bg-white text-gray-900"
                    : "text-white/80 hover:text-white"
                }`}
              >
                Image to Video
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  HOT
                </span>
              </button>
            </div>

            {/* Main Content Area */}
            {activeTab === "text-to-image" && (
              <div className="space-y-6">
                <div>
                  <textarea
                    placeholder="Describe the image you want"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full h-32 px-4 py-3 !bg-transparent border border-white/50 rounded-lg text-white placeholder-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-white/30 backdrop-blur-lg shadow-lg"
                    style={{ backgroundColor: 'transparent !important' }}
                  />
                </div>

                {/* Options Row */}
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="relative" data-dropdown="style">
                    <button
                      onClick={() => openDropdown('style')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>🎨</span>
                      <span>
                        {styleCategories.flatMap(cat => cat.styles).find(s => s.value === selectedStyle)?.label || '无样式'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                  <div className="relative" data-dropdown="aspect-ratio">
                    <button
                      onClick={() => openDropdown('aspectRatio')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>📐</span>
                      <span>
                        {aspectRatioOptions.find(r => r.value === selectedAspectRatio)?.label || 'Square (1:1)'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Aspect Ratio Selection Dropdown */}
                    {showAspectRatioModal && (
                      <div className="absolute top-full left-0 mt-1 bg-gray-900 rounded-lg w-48 shadow-2xl border border-gray-700 z-[10000]">
                        {(activeTab === "image-to-image" as any ? imageToImageAspectRatioOptions : aspectRatioOptions).map((ratio) => (
                          <button
                            key={ratio.value}
                            onClick={() => {
                              setSelectedAspectRatio(ratio.value);
                              setShowAspectRatioModal(false);
                            }}
                            className={`w-full px-4 py-3 text-left transition-all flex items-center gap-3 hover:bg-gray-800 first:rounded-t-lg last:rounded-b-lg border-b border-gray-700 last:border-b-0 ${
                              selectedAspectRatio === ratio.value
                                ? 'bg-gray-800'
                                : ''
                            }`}
                          >
                            <div className="flex-1">
                              <div className="font-medium text-white text-sm">{ratio.label}</div>
                            </div>
                            {selectedAspectRatio === ratio.value && (
                              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="relative" data-dropdown="image-count">
                    <button
                      onClick={() => openDropdown('imageCount')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>🖼️</span>
                      <span>
                        {imageCountOptions.find(c => c.value === selectedImageCount)?.label || '1 Image'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Image Count Selection Dropdown */}
                    {showImageCountModal && (
                      <div className="absolute top-full left-0 mt-1 bg-gray-900 rounded-lg w-40 shadow-2xl border border-gray-700 z-[10000]">
                        {(activeTab === "image-to-image" as any ? imageToImageCountOptions : imageCountOptions).map((count) => (
                          <button
                            key={count.value}
                            onClick={() => {
                              // 检查登录和积分
                              if (count.value > 1) {
                                if (!session?.user) {
                                  toast.error("请先登录才能生成多张图片");
                                  return;
                                }
                                if (userCredits === null || userCredits < count.value) {
                                  toast.error(`生成 ${count.value} 张图片需要 ${count.value} 积分，您当前积分不足`);
                                  return;
                                }
                              }
                              setSelectedImageCount(count.value);
                              setShowImageCountModal(false);
                            }}
                            className={`w-full px-4 py-3 text-left transition-all flex items-center gap-3 hover:bg-gray-800 first:rounded-t-lg last:rounded-b-lg border-b border-gray-700 last:border-b-0 ${
                              selectedImageCount === count.value
                                ? 'bg-gray-800'
                                : ''
                            } ${
                              count.value > 1 && (!session?.user || (userCredits !== null && userCredits < count.value))
                                ? 'opacity-50 cursor-not-allowed'
                                : ''
                            }`}
                            disabled={count.value > 1 && (!session?.user || (userCredits !== null && userCredits < count.value))}
                          >
                            <div className="flex-1">
                              <div className="font-medium text-white text-sm">{count.label}</div>
                            </div>
                            {selectedImageCount === count.value && (
                              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="relative" data-dropdown="color">
                    <button
                      onClick={() => openDropdown('color')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>{colorOptions.find(c => c.value === selectedColor)?.icon || '✨'}</span>
                      <span>
                        {colorOptions.find(c => c.value === selectedColor)?.label || 'Vibrant Colors'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Color Selection Dropdown */}
                    {showColorModal && (
                      <div className="absolute top-full left-0 mt-1 bg-gray-900 rounded-lg w-48 shadow-2xl border border-gray-700 z-[10000]">
                        {(activeTab === "image-to-image" as any ? imageToImageColorOptions : colorOptions).map((color) => (
                          <button
                            key={color.value}
                            onClick={() => {
                              setSelectedColor(color.value);
                              setShowColorModal(false);
                            }}
                            className={`w-full px-4 py-3 text-left transition-all flex items-center gap-3 hover:bg-gray-800 first:rounded-t-lg last:rounded-b-lg border-b border-gray-700 last:border-b-0 ${
                              selectedColor === color.value
                                ? 'bg-gray-800'
                                : ''
                            }`}
                          >
                            <div className="text-lg">{color.icon}</div>
                            <div className="flex-1">
                              <div className="font-medium text-white text-sm">{color.label}</div>
                            </div>
                            {selectedColor === color.value && (
                              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="relative" data-dropdown="composition">
                    <button
                      onClick={() => openDropdown('composition')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>{compositionOptions.find(c => c.value === selectedComposition)?.icon || '🚫'}</span>
                      <span>
                        {compositionOptions.find(c => c.value === selectedComposition)?.label || 'No Composition'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Composition Selection Dropdown */}
                    {showCompositionModal && (
                      <div className="absolute top-full left-0 mt-1 bg-gray-900 rounded-lg w-52 shadow-2xl border border-gray-700 z-[10000]">
                        {(activeTab === "image-to-image" as any ? imageToImageCompositionOptions : compositionOptions).map((composition) => (
                          <button
                            key={composition.value}
                            onClick={() => {
                              setSelectedComposition(composition.value);
                              setShowCompositionModal(false);
                            }}
                            className={`w-full px-4 py-3 text-left transition-all flex items-center gap-3 hover:bg-gray-800 first:rounded-t-lg last:rounded-b-lg border-b border-gray-700 last:border-b-0 ${
                              selectedComposition === composition.value
                                ? 'bg-gray-800'
                                : ''
                            }`}
                          >
                            <div className="text-lg">{composition.icon}</div>
                            <div className="flex-1">
                              <div className="font-medium text-white text-sm">{composition.label}</div>
                            </div>
                            {selectedComposition === composition.value && (
                              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                {showProgress && (
                  <div className="space-y-3">
                    {/* 120秒倒计时 */}
                    <div className="flex justify-center">
                      <GenerationCountdown
                        isActive={isGenerating}
                        initialSeconds={120}
                        onFirstRoundComplete={() => {
                          toast.info("⏰ 120秒倒计时完成，启动30秒延时倒计时");
                        }}
                        onSecondRoundComplete={() => {
                          toast.warning("⚠️ 150秒倒计时全部完成，生成可能需要更长时间");
                        }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-white/80 text-sm">
                      <span>{progressMessage}</span>
                      <span>{progress.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>

                    <div className="text-center text-white/60 text-xs">
                      gpt-4o-image 模型生成彩色图像中，预计需要 40-120 秒
                    </div>
                  </div>
                )}

                {/* Generate Button */}
                <div className="flex justify-between items-center">
                  <button className="px-4 py-2 text-white/80 hover:text-white transition-colors">
                    Clear
                  </button>
                  <button
                    onClick={generateImage}
                    disabled={isGenerating || (activeTab === "text-to-image" ? !prompt.trim() : uploadedImages.length === 0)}
                    className="px-8 py-3 bg-transparent border border-white/50 text-white rounded-full font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg backdrop-blur-lg"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        Generate
                        <span className="text-lg">→</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {activeTab === "image-to-image" && (
              <div className="space-y-6">

                {/* 图片上传和文本输入的左右布局 */}
                <div className="flex gap-6">
                  {/* 图片上传区域 - 占1/4 */}
                  <div className="w-1/4">
                    <div
                      className="border-2 border-dashed border-white/30 rounded-lg p-4 text-center cursor-pointer hover:border-white/50 transition-colors bg-white/5"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploadedImageUrls.length > 0 ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-white/80 text-xs">
                              {uploadedImageUrls.length} image(s)
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setUploadedImageUrls([]);
                                setUploadedImages([]);
                              }}
                              className="text-red-400 hover:text-red-300 text-xs transition-colors"
                            >
                              Clear
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto">
                            {uploadedImageUrls.map((url, index) => (
                              <div key={index} className="relative">
                                <img
                                  src={url}
                                  alt={`Uploaded ${index + 1}`}
                                  className="w-full h-32 object-contain rounded border border-white/20 bg-black/20"
                                  loading="lazy"
                                  decoding="async"
                                />
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const newUrls = uploadedImageUrls.filter((_, i) => i !== index);
                                    const newImages = uploadedImages.filter((_, i) => i !== index);
                                    setUploadedImageUrls(newUrls);
                                    setUploadedImages(newImages);
                                  }}
                                  className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                                >
                                  ×
                                </button>
                                {index === 0 && (
                                  <div className="absolute bottom-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                                    Main
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                          <p className="text-white/80 text-xs">Click to add more</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Upload className="h-8 w-8 mx-auto text-white/60" />
                          <div>
                            <p className="text-white text-sm">Upload images</p>
                            <p className="text-white/60 text-xs">JPG, PNG, max 10MB</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>

                  {/* 文本输入区域 - 占3/4 */}
                  <div className="w-3/4">
                    <textarea
                      placeholder="Describe the image you want"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="w-full h-48 px-4 py-3 !bg-transparent border border-white/50 rounded-lg text-white placeholder-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-white/30 backdrop-blur-lg shadow-lg"
                      style={{ backgroundColor: 'transparent !important' }}
                    />
                  </div>
                </div>

                {/* Options Row */}
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="relative" data-dropdown="style">
                    <button
                      onClick={() => openDropdown('style')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>🎨</span>
                      <span>
                        {styleCategories.flatMap(cat => cat.styles).find(s => s.value === selectedStyle)?.label || '无样式'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                  <div className="relative" data-dropdown="aspect-ratio">
                    <button
                      onClick={() => openDropdown('aspectRatio')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>📐</span>
                      <span>
                        {imageToImageAspectRatioOptions.find(r => r.value === selectedAspectRatio)?.label || 'Keep Original'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                  <div className="relative" data-dropdown="image-count">
                    <button
                      onClick={() => openDropdown('imageCount')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>🖼️</span>
                      <span>
                        {imageToImageCountOptions.find(c => c.value === selectedImageCount)?.label || '1 Variation'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                  <div className="relative" data-dropdown="color">
                    <button
                      onClick={() => openDropdown('color')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>{imageToImageColorOptions.find(c => c.value === selectedColor)?.icon || '🎨'}</span>
                      <span>
                        {imageToImageColorOptions.find(c => c.value === selectedColor)?.label || 'Keep Original Colors'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                  <div className="relative" data-dropdown="composition">
                    <button
                      onClick={() => openDropdown('composition')}
                      className="flex items-center gap-2 px-3 py-2 bg-transparent border border-white/50 rounded-lg text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>{imageToImageCompositionOptions.find(c => c.value === selectedComposition)?.icon || '📐'}</span>
                      <span>
                        {imageToImageCompositionOptions.find(c => c.value === selectedComposition)?.label || 'Keep Composition'}
                      </span>
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                {showProgress && (
                  <div className="space-y-3">
                    {/* 120秒倒计时 */}
                    <div className="flex justify-center">
                      <GenerationCountdown
                        isActive={isGenerating}
                        initialSeconds={120}
                        onFirstRoundComplete={() => {
                          toast.info("⏰ 120秒倒计时完成，启动30秒延时倒计时");
                        }}
                        onSecondRoundComplete={() => {
                          toast.warning("⚠️ 150秒倒计时全部完成，生成可能需要更长时间");
                        }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-white/80 text-sm">
                      <span>{progressMessage}</span>
                      <span>{progress.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>

                    <div className="text-center text-white/60 text-xs">
                      GPT-4o-image 模型生成中，预计需要 40-120 秒
                    </div>
                  </div>
                )}

                {/* Generate Button */}
                <div className="flex justify-between items-center">
                  <button className="px-4 py-2 text-white/80 hover:text-white transition-colors">
                    Clear
                  </button>
                  <button
                    onClick={generateImage}
                    disabled={isGenerating || !uploadedImageUrl}
                    className="px-8 py-3 bg-transparent border border-white/50 text-white rounded-lg font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        Generate
                        <span className="text-lg">→</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {activeTab === "text-to-video" && (
              <div className="space-y-6">
                <div>
                  <textarea
                    placeholder="Describe the video effect you want to generate"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full h-32 px-4 py-3 !bg-transparent border border-white/50 rounded-lg text-white placeholder-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-white/30 backdrop-blur-lg shadow-lg"
                  />
                </div>

                {/* Video Options Row */}
                <div className="flex flex-wrap gap-4 items-center">
                  <button
                    onClick={() => openDropdown('aspectRatio')}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
                  >
                    <span className="text-sm">📐</span>
                    <span className="text-sm">16:9 横屏</span>
                  </button>

                  <div className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white">
                    <span className="text-sm">🤖</span>
                    <span className="text-sm">veo3 (消耗10积分/视频)</span>
                  </div>

                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <span>🎬</span>
                    <span>高质量模式</span>
                  </div>
                </div>

                {/* Generate Button */}
                <div className="flex justify-between items-center">
                  <button
                    onClick={() => setPrompt("")}
                    className="px-4 py-2 text-white/80 hover:text-white transition-colors"
                  >
                    Clear
                  </button>
                  <button
                    onClick={generateVideo}
                    disabled={isGenerating || !prompt.trim()}
                    className="px-8 py-3 bg-transparent border border-white/50 text-white rounded-lg font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        Generate
                        <span className="text-lg">→</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {activeTab === "image-to-video" && (
              <div className="space-y-6">

                {/* 图片上传和文本输入的左右布局 */}
                <div className="flex gap-6">
                  {/* 图片上传区域 - 占1/4 */}
                  <div className="w-1/4">
                    <div
                      className="border-2 border-dashed border-white/30 rounded-lg p-4 text-center cursor-pointer hover:border-white/50 transition-colors bg-white/5"
                      onClick={() => videoFileInputRef.current?.click()}
                    >
                      {uploadedImageUrl ? (
                        <div className="space-y-3">
                          <img
                            src={uploadedImageUrl}
                            alt="Uploaded"
                            className="max-h-40 mx-auto rounded-lg"
                            loading="lazy"
                            decoding="async"
                          />
                          <p className="text-white/80 text-sm">Click to change image</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <Upload className="h-12 w-12 mx-auto text-white/60" />
                          <div>
                            <p className="text-white text-lg">Upload</p>
                            <p className="text-white/60 text-sm">Supports JPG, PNG formats, max 10MB</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <input
                      ref={videoFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleVideoImageUpload}
                      className="hidden"
                    />
                  </div>

                  {/* 文本输入区域 - 占3/4 */}
                  <div className="w-3/4">
                    <textarea
                      placeholder="Describe the video effect to be generated from the image"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="w-full h-48 px-4 py-3 !bg-transparent border border-white/50 rounded-lg text-white placeholder-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-white/30 backdrop-blur-lg shadow-lg"
                      style={{ backgroundColor: 'transparent !important' }}
                    />
                  </div>
                </div>

                {/* Video Options Row */}
                <div className="flex flex-wrap gap-4 items-center">
                  <button
                    onClick={() => openDropdown('aspectRatio')}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
                  >
                    <span className="text-sm">📐</span>
                    <span className="text-sm">16:9 横屏</span>
                  </button>

                  <div className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white">
                    <span className="text-sm">🤖</span>
                    <span className="text-sm">veo3 (消耗10积分/视频)</span>
                  </div>

                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <span>🎬</span>
                    <span>高质量模式</span>
                  </div>
                </div>

                {/* Generate Button */}
                <div className="flex justify-between items-center">
                  <button
                    onClick={() => {
                      setPrompt("");
                      setUploadedImageUrls([]);
                      setUploadedImages([]);
                    }}
                    className="px-4 py-2 text-white/80 hover:text-white transition-colors"
                  >
                    Clear
                  </button>
                  <button
                    onClick={generateVideo}
                    disabled={isGenerating || !uploadedImageUrl}
                    className="px-8 py-3 bg-transparent border border-white/50 text-white rounded-lg font-medium hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        Generate
                        <span className="text-lg">→</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Results Display */}
            {generatedImages.length > 0 && (
              <div className="mt-8">
                <h3 className="text-white text-lg font-medium mb-4">Generated Images</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {generatedImages.map((image, index) => {
                    console.log(`🖼️ 渲染图片 ${index + 1}:`, {
                      id: image.id,
                      url: image.url,
                      originalUrl: image.originalUrl,
                      urlLength: image.url.length,
                      isLocalPath: image.url.startsWith('/'),
                      urlType: image.url.includes('filesystem.site') ? 'Filesystem.site' :
                               image.url.includes('videos.openai.com') ? 'OpenAI Videos' : 'Unknown'
                    });

                    return (
                    <div key={index} className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                      <img
                        src={image.url}
                        alt={`Generated ${index + 1}`}
                        className="w-full rounded-lg"
                        loading={index < 2 ? "eager" : "lazy"}
                        decoding="async"
                        onLoad={(e) => {
                          const target = e.target as HTMLImageElement;
                          console.log('✅ 图片加载成功:', image.url);
                          console.log('✅ 图片尺寸:', target.naturalWidth + 'x' + target.naturalHeight);
                          console.log('✅ 是否为真实图片:', !image.url.includes('placeholder-image'));
                          // 清除重试计数
                          target.dataset.retryCount = '0';
                        }}
                        onError={(e) => {
                          // 阻止错误冒泡
                          e.preventDefault();
                          e.stopPropagation();

                          try {
                            console.error('❌ 图片加载失败:', image.url);
                            console.log('🔍 图片信息:', {
                              url: image.url,
                              originalUrl: image.originalUrl,
                              style: image.style
                            });

                            const target = e.target as HTMLImageElement;
                            console.log('当前src:', target.src);
                            console.log('是否为filesystem.site:', image.url.includes('filesystem.site'));

                          // 如果是filesystem.site的URL，给更多时间加载，多次重试
                          if (image.url.includes('filesystem.site')) {
                            const retryCount = parseInt(target.dataset.retryCount || '0');
                            if (retryCount < 3) {
                              console.log(`🔄 filesystem.site图片重试 ${retryCount + 1}/3...`);
                              target.dataset.retryCount = (retryCount + 1).toString();

                              setTimeout(() => {
                                console.log('🔄 重新加载filesystem.site图片:', image.url);
                                target.src = image.url + '?retry=' + Date.now() + '&attempt=' + (retryCount + 1);
                              }, (retryCount + 1) * 3000); // 3秒、6秒、9秒
                              return;
                            }
                          }

                          // 如果有原始URL且不同，尝试使用原始URL
                          if (image.originalUrl && target.src !== image.originalUrl && !target.src.includes('placeholder-image')) {
                            console.log('🔄 尝试使用原始URL:', image.originalUrl);
                            target.src = image.originalUrl;
                            return;
                          }

                          // 只有在真正所有方法都失败后才使用占位符
                          if (!target.src.includes('placeholder-image')) {
                            console.log('⚠️ 所有URL都失败，使用占位符图片');
                            const fallbackUrl = `/api/placeholder-image?style=${image.style}&index=${index + 1}`;
                            console.log('🔄 使用本地占位符图片:', fallbackUrl);
                            target.src = fallbackUrl;

                            // 更新状态中的URL
                            setGeneratedImages(prev =>
                              prev.map((img, i) =>
                                i === index ? { ...img, url: fallbackUrl } : img
                              )
                            );
                          }
                          } catch (error) {
                            console.error('❌ 图片错误处理失败:', error);
                            // 防止错误冒泡，静默处理
                            // 强制设置占位符图片
                            const target = e.target as HTMLImageElement;
                            if (target && !target.src.includes('placeholder-image')) {
                              target.src = `/api/placeholder-image?style=${image.style}&index=${index + 1}`;
                            }
                          }

                          // 返回 false 阻止默认错误处理
                          return false;
                        }}
                      />
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-white/80 text-sm" title={image.prompt}>
                              {image.prompt ? (image.prompt.length > 30 ? image.prompt.substring(0, 30) + '...' : image.prompt) : `Image ${index + 1}`}
                            </span>
                            {image.downloaded && (
                              <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full border border-green-500/30">
                                📁 本地存储
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => downloadImage(image.url, image.fileName || `generated-image-${index + 1}.png`)}
                            className="px-3 py-1 bg-white/20 text-white text-sm rounded hover:bg-white/30 transition-colors"
                          >
                            Download
                          </button>
                        </div>
                        {image.downloaded && image.fileSize && (
                          <div className="text-white/60 text-xs">
                            📄 {image.fileName} ({(image.fileSize / 1024).toFixed(1)} KB)
                          </div>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Video Results Display */}
            {generatedVideos.length > 0 && (
              <div className="mt-8">
                <h3 className="text-white text-lg font-medium mb-4">Generated Videos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {generatedVideos.map((video, index) => (
                    <div key={index} className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                      <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden relative">
                        {video.bitmapGenerated && video.bitmapUrl ? (
                          // 显示位图预览，点击后播放视频
                          <div className="relative w-full h-full group cursor-pointer"
                               onClick={() => {
                                 // 创建视频播放模态框或直接播放
                                 const videoElement = document.createElement('video');
                                 videoElement.src = video.url;
                                 videoElement.controls = true;
                                 videoElement.autoplay = true;
                                 videoElement.className = 'w-full h-full object-cover';

                                 // 替换当前内容
                                 const container = document.getElementById(`video-container-${index}`);
                                 if (container) {
                                   container.innerHTML = '';
                                   container.appendChild(videoElement);
                                 }
                               }}>
                            <img
                              src={video.bitmapUrl}
                              alt={`Video bitmap preview ${index + 1}`}
                              className="w-full h-full object-cover"
                              loading={index < 2 ? "eager" : "lazy"}
                              decoding="async"
                            />
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                              <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6 text-gray-800 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M8 5v14l11-7z"/>
                                </svg>
                              </div>
                            </div>
                            <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                              🎞️ Bitmap Preview
                            </div>
                          </div>
                        ) : video.url.includes('placeholder-video') ? (
                          <iframe
                            src={video.url}
                            className="w-full h-full"
                            title={`Generated Video ${index + 1}`}
                          />
                        ) : (
                          <div id={`video-container-${index}`} className="w-full h-full">
                            <video
                              src={video.url}
                              controls
                              className="w-full h-full object-cover"
                              poster="/api/video-placeholder"
                            >
                              Your browser does not support the video tag.
                            </video>
                          </div>
                        )}
                      </div>
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-white/60 text-xs">🎬</span>
                            <span className="text-white/60 text-xs">{video.mode === 'text-to-video' ? 'Text to Video' : 'Image to Video'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-white/60 text-xs">⏱️</span>
                            <span className="text-white/60 text-xs">{video.duration}s</span>
                          </div>
                        </div>
                        <p className="text-white/80 text-sm line-clamp-2">{video.prompt}</p>
                        <div className="flex justify-between items-center pt-2">
                          <div className="flex items-center gap-2">
                            <span className="text-white/60 text-xs">📐</span>
                            <span className="text-white/60 text-xs">{video.aspectRatio}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = video.url;
                                link.download = `video-${video.id}.mp4`;
                                link.click();
                                toast.success("Video download started!");
                              }}
                              className="px-3 py-1 bg-white/20 text-white text-xs rounded hover:bg-white/30 transition-colors"
                            >
                              Download
                            </button>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(video.prompt);
                                toast.success("Prompt copied!");
                              }}
                              className="px-3 py-1 bg-white/20 text-white text-xs rounded hover:bg-white/30 transition-colors"
                            >
                              Copy Prompt
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>


      </div>

      {/* Style Selection Modal */}
      {showStyleModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[10000] flex items-center justify-center p-4"
          onClick={() => setShowStyleModal(false)}
        >
          <div
            className="bg-black rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-black p-4 border-b border-gray-800 z-10">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Choose Your Style</h3>
                  <p className="text-sm text-gray-300">Select an artistic style for your image generation</p>
                </div>
                <button
                  onClick={() => setShowStyleModal(false)}
                  className="text-gray-400 hover:text-white transition-colors text-xl p-1 hover:bg-gray-800 rounded-full"
                >
                  ✕
                </button>
              </div>

            </div>
            <div className="p-4 space-y-6">
              {styleCategories.map((category, categoryIndex) => {

                return (
                <div key={categoryIndex} className="space-y-3">
                  <div className="text-center">
                    <h4 className="text-lg font-bold text-white mb-1">{category.title}</h4>
                    <div className="w-16 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2">
                    {category.styles.map((style) => (
                      <button
                        key={style.value}
                        onClick={() => handleStyleSelection(style.value)}
                        className={`relative group rounded-lg overflow-hidden transition-all duration-200 border ${
                          selectedStyle === style.value
                            ? 'border-blue-500 shadow-lg scale-105 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md hover:scale-102 bg-white'
                        }`}
                      >
                        <div className="aspect-square relative overflow-hidden bg-gray-100">
                          <img
                            src={style.image}
                            alt={style.label}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            loading="lazy"
                            decoding="async"
                          />
                          {style.badge && (
                            <div className={`absolute top-1 right-1 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold shadow-md ${
                              style.badge === 'HOT' ? 'bg-gradient-to-r from-red-500 to-pink-500' :
                              style.badge === 'NEW' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                              'bg-gradient-to-r from-blue-500 to-purple-500'
                            }`}>
                              {style.badge}
                            </div>
                          )}
                          {selectedStyle === style.value && (
                            <div className="absolute top-2 left-2">
                              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        </div>
                        <div className="p-2 text-left bg-white">
                          <div className="font-semibold text-gray-900 text-xs leading-tight truncate">{style.label}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        </div>
      )}










      </div>
    </section>
  );
}
