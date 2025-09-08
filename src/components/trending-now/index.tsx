'use client';

import React, { useRef, useEffect } from 'react';

const TrendingNow = () => {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const trendingVideos = [
    "/trending-videos/trending1.mp4",
    "/trending-videos/trending2.mp4",
    "/trending-videos/trending3.mp4",
    "/trending-videos/trending4.mp4",
    "/trending-videos/trending5.mp4",
    "/trending-videos/trending6.mp4",
    "/trending-videos/trending7.mp4",
    "/trending-videos/trending8.mp4",
    "/trending-videos/trending9.mp4",
    "/trending-videos/trending10.mp4",
    "/trending-videos/trending11.mp4",
    "/trending-videos/trending12.mp4",
    "/trending-videos/trending13.mp4"
  ];

  // 自动播放所有视频
  useEffect(() => {
    const playAllVideos = () => {
      videoRefs.current.forEach((video) => {
        if (video) {
          video.muted = true; // 静音自动播放
          video.loop = true;  // 循环播放
          video.play().catch(() => {
            // 忽略自动播放失败的错误
          });
        }
      });
    };

    // 延迟一点时间确保视频元素已加载
    const timer = setTimeout(playAllVideos, 100);
    return () => clearTimeout(timer);
  }, []);

  // 自动滑动效果
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let scrollPosition = 0;
    let intervalId: NodeJS.Timeout;
    const scrollSpeed = 1.2; // 更快的滑动速度
    const cardWidth = 240 + 12; // 卡片宽度 + gap (调整为竖向卡片宽度)
    const totalCards = trendingVideos.length;
    const maxScroll = cardWidth * totalCards;

    const autoScroll = () => {
      scrollPosition += scrollSpeed;

      // 当滚动到一半时（原始视频结束），重置到开头实现无缝循环
      if (scrollPosition >= maxScroll) {
        scrollPosition = 0;
      }

      container.scrollLeft = scrollPosition;
    };

    const startScrolling = () => {
      intervalId = setInterval(autoScroll, 16); // 约60fps
    };

    const stopScrolling = () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };

    // 开始自动滑动
    startScrolling();

    // 鼠标悬停时暂停滑动
    const handleMouseEnter = stopScrolling;
    const handleMouseLeave = startScrolling;

    container.addEventListener('mouseenter', handleMouseEnter);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      stopScrolling();
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <section className="py-16 bg-black relative overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-orange-400">
            Trending Now
          </h2>
        </div>

        {/* Horizontal Scrolling Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-3 overflow-hidden"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {/* 复制视频数组以实现无缝循环 */}
          {[...trendingVideos, ...trendingVideos].map((videoSrc, index) => (
            <div
              key={index}
              className="flex-shrink-0 w-60 h-[427px] rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
              style={{ aspectRatio: '9/16' }}
            >
              <video
                ref={(el) => {
                  if (index < trendingVideos.length) {
                    videoRefs.current[index] = el;
                  }
                }}
                src={videoSrc}
                className="w-full h-full object-cover"
                muted
                loop
                playsInline
                autoPlay
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrendingNow;
