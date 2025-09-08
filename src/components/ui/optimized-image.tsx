"use client";

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  placeholder?: 'blur' | 'empty';
  onLoad?: () => void;
  onError?: (error: any) => void;
  sizes?: string;
  quality?: number;
}

export default function OptimizedImage({
  src,
  alt,
  className,
  width,
  height,
  priority = false,
  placeholder = 'empty',
  onLoad,
  onError,
  sizes,
  quality = 85,
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState<string>('');
  const imgRef = useRef<HTMLImageElement>(null);

  // 检测浏览器支持的格式
  const getBrowserSupport = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    
    const supportsWebp = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    const supportsAvif = canvas.toDataURL('image/avif').indexOf('data:image/avif') === 0;
    
    return { supportsWebp, supportsAvif };
  };

  // 生成优化的图片URL
  const generateOptimizedUrl = (originalSrc: string, size: 'full' | 'thumb' = 'full') => {
    // 如果是generated-images中的文件
    if (originalSrc.includes('/generated-images/')) {
      const fileName = originalSrc.split('/').pop();
      if (fileName) {
        return `/api/optimized-image?file=${fileName}&format=auto&size=${size}`;
      }
    }
    
    // 如果是外部URL，使用图片代理
    if (originalSrc.startsWith('http')) {
      return `/api/image-proxy?url=${encodeURIComponent(originalSrc)}`;
    }
    
    return originalSrc;
  };

  // 预加载缩略图
  const preloadThumbnail = (src: string) => {
    if (src.includes('/generated-images/')) {
      const fileName = src.split('/').pop();
      if (fileName) {
        const thumbUrl = `/api/optimized-image?file=${fileName}&format=auto&size=thumb`;
        const img = new Image();
        img.src = thumbUrl;
        return thumbUrl;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!src) return;

    setIsLoading(true);
    setHasError(false);

    // 如果是优先加载，直接使用完整图片
    if (priority) {
      setCurrentSrc(generateOptimizedUrl(src, 'full'));
    } else {
      // 先加载缩略图，再加载完整图片
      const thumbUrl = preloadThumbnail(src);
      if (thumbUrl) {
        setCurrentSrc(thumbUrl);
        
        // 预加载完整图片
        const fullImg = new Image();
        fullImg.onload = () => {
          setCurrentSrc(generateOptimizedUrl(src, 'full'));
        };
        fullImg.src = generateOptimizedUrl(src, 'full');
      } else {
        setCurrentSrc(generateOptimizedUrl(src, 'full'));
      }
    }
  }, [src, priority]);

  const handleLoad = () => {
    setIsLoading(false);
    onLoad?.();
  };

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    console.error('OptimizedImage load error:', e);
    setHasError(true);
    setIsLoading(false);
    
    // 尝试回退到原始URL
    if (currentSrc !== src) {
      setCurrentSrc(src);
      return;
    }
    
    onError?.(e);
  };

  // 生成srcSet用于响应式图片
  const generateSrcSet = () => {
    if (!src.includes('/generated-images/')) return undefined;
    
    const fileName = src.split('/').pop();
    if (!fileName) return undefined;

    return [
      `/api/optimized-image?file=${fileName}&format=webp&size=thumb 400w`,
      `/api/optimized-image?file=${fileName}&format=webp&size=full 1024w`,
      `/api/optimized-image?file=${fileName}&format=avif&size=full 1024w`,
    ].join(', ');
  };

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {/* 加载占位符 */}
      {isLoading && placeholder === 'blur' && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse rounded" />
      )}
      
      {/* 主图片 */}
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        width={width}
        height={height}
        srcSet={generateSrcSet()}
        sizes={sizes || '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          'transition-opacity duration-300',
          isLoading ? 'opacity-0' : 'opacity-100',
          hasError ? 'opacity-50' : '',
          'w-full h-full object-cover'
        )}
        style={{
          aspectRatio: width && height ? `${width}/${height}` : undefined,
        }}
      />
      
      {/* 错误状态 */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-500 text-sm">
          <div className="text-center">
            <div className="mb-2">🖼️</div>
            <div>图片加载失败</div>
          </div>
        </div>
      )}
      
      {/* 加载指示器 */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}
    </div>
  );
}
