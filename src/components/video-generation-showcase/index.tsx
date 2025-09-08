'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

const VideoGenerationShowcase = () => {
  const [playingVideo, setPlayingVideo] = useState<number | null>(null);
  const [mutedVideos, setMutedVideos] = useState<Set<number>>(new Set());
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const videoData = [
    {
      id: 1,
      src: "/videos/generation-examples/video1.mp4",
      title: "AI Character Animation",
      description: "Realistic character movements with fluid motion",
      aspectRatio: "aspect-video"
    },
    {
      id: 2,
      src: "/videos/generation-examples/video2.mp4",
      title: "Cinematic Landscape",
      description: "Atmospheric outdoor scene with natural lighting",
      aspectRatio: "aspect-video"
    },
    {
      id: 3,
      src: "/videos/generation-examples/video3.mp4",
      title: "Character Interaction",
      description: "Detailed facial expressions and gestures",
      aspectRatio: "aspect-square"
    },
    {
      id: 4,
      src: "/videos/generation-examples/video4.mp4",
      title: "Urban Environment",
      description: "City scene with dynamic lighting effects",
      aspectRatio: "aspect-video"
    },
    {
      id: 5,
      src: "/videos/generation-examples/video5.mp4",
      title: "Nature Scene",
      description: "Fluid water effects and natural elements",
      aspectRatio: "aspect-[4/5]"
    },
    {
      id: 6,
      src: "/videos/generation-examples/video6.mp4",
      title: "Abstract Visualization",
      description: "Artistic interpretation with creative effects",
      aspectRatio: "aspect-video"
    },
    {
      id: 7,
      src: "/videos/generation-examples/video7.mp4",
      title: "Fantasy World",
      description: "Magical elements and fantastical environments",
      aspectRatio: "aspect-square"
    },
    {
      id: 8,
      src: "/videos/generation-examples/video8.mp4",
      title: "Portrait Animation",
      description: "Subtle facial animations and expressions",
      aspectRatio: "aspect-video"
    },
    {
      id: 9,
      src: "/videos/generation-examples/video9.mp4",
      title: "VEO3 Prompts Demo",
      description: "Advanced AI video generation showcase",
      aspectRatio: "aspect-[4/5]"
    },
    {
      id: 10,
      src: "/videos/generation-examples/video10.mp4",
      title: "Ghibli Style Animation",
      description: "Studio Ghibli inspired artistic animation",
      aspectRatio: "aspect-video"
    },
    {
      id: 11,
      src: "/videos/generation-examples/video11.mp4",
      title: "Anime Character Scene",
      description: "Detailed anime-style character animation",
      aspectRatio: "aspect-square"
    },
    {
      id: 12,
      src: "/videos/generation-examples/video12.mp4",
      title: "Atmospheric Scene",
      description: "Moody lighting with cinematic composition",
      aspectRatio: "aspect-video"
    },
    {
      id: 13,
      src: "/videos/generation-examples/video13.mp4",
      title: "Dynamic Action Scene",
      description: "High-energy animation with fluid movements",
      aspectRatio: "aspect-[4/5]"
    },
    {
      id: 14,
      src: "/videos/generation-examples/video14.mp4",
      title: "Cinematic Storytelling",
      description: "Professional-grade narrative video sequence",
      aspectRatio: "aspect-video"
    },
    {
      id: 15,
      src: "/videos/generation-examples/video15.mp4",
      title: "Character Drama",
      description: "Emotional character interaction and dialogue",
      aspectRatio: "aspect-square"
    },
    {
      id: 16,
      src: "/videos/generation-examples/video16.mp4",
      title: "Visual Effects Showcase",
      description: "Advanced VFX and post-production techniques",
      aspectRatio: "aspect-video"
    }
  ];

  const togglePlay = (videoId: number) => {
    const videoIndex = videoData.findIndex(v => v.id === videoId);
    const video = videoRefs.current[videoIndex];
    
    if (!video) return;

    if (playingVideo === videoId) {
      video.pause();
      setPlayingVideo(null);
    } else {
      // Pause all other videos
      videoRefs.current.forEach((v, index) => {
        if (v && index !== videoIndex) {
          v.pause();
        }
      });
      
      video.play();
      setPlayingVideo(videoId);
    }
  };

  const toggleMute = (videoId: number) => {
    const videoIndex = videoData.findIndex(v => v.id === videoId);
    const video = videoRefs.current[videoIndex];
    
    if (!video) return;

    const newMutedVideos = new Set(mutedVideos);
    if (mutedVideos.has(videoId)) {
      newMutedVideos.delete(videoId);
      video.muted = false;
    } else {
      newMutedVideos.add(videoId);
      video.muted = true;
    }
    setMutedVideos(newMutedVideos);
  };

  const handleVideoEnd = (videoId: number) => {
    setPlayingVideo(null);
  };



  return (
    <section className="py-16 bg-black">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            AI Video Generation
            <span className="bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent"> Showcase</span>
          </h2>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Explore stunning AI-generated videos showcasing the power of artificial intelligence in creating dynamic, realistic content
          </p>
        </div>

        {/* Masonry/Waterfall Layout */}
        <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
          {videoData.map((video, index) => (
            <div
              key={video.id}
              className="break-inside-avoid mb-6 bg-gray-800/30 backdrop-blur-sm border border-gray-700/30 rounded-lg overflow-hidden hover:border-gray-600/50 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 group"
            >
              <div className={`relative ${video.aspectRatio}`}>
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  src={video.src}
                  className="w-full h-full object-cover"
                  muted={mutedVideos.has(video.id)}
                  onEnded={() => handleVideoEnd(video.id)}
                  playsInline
                />

                {/* Overlay Controls */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-white font-medium text-sm mb-1 line-clamp-1">{video.title}</h3>
                    <p className="text-gray-300 text-xs mb-2 line-clamp-1">{video.description}</p>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => togglePlay(video.id)}
                        className="w-8 h-8 bg-gradient-to-r from-blue-500/80 to-purple-600/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:from-blue-600/90 hover:to-purple-700/90 transition-all duration-200 shadow-lg"
                      >
                        {playingVideo === video.id ? (
                          <Pause className="w-4 h-4 text-white" />
                        ) : (
                          <Play className="w-4 h-4 text-white ml-0.5" />
                        )}
                      </button>

                      <button
                        onClick={() => toggleMute(video.id)}
                        className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-200 shadow-lg"
                      >
                        {mutedVideos.has(video.id) ? (
                          <VolumeX className="w-4 h-4 text-white" />
                        ) : (
                          <Volume2 className="w-4 h-4 text-white" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Video Info Below */}
              <div className="p-4">
                <h3 className="text-white font-medium text-base mb-2">{video.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{video.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default VideoGenerationShowcase;
