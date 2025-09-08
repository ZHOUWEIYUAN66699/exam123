import { NextRequest, NextResponse } from 'next/server';

interface GeneratedVideo {
  id: string;
  url: string;
  prompt: string;
  mode: string;
  aspectRatio: string;
  duration: number;
  createdAt: Date;
}

export async function POST(request: NextRequest) {
  try {
    console.log('=== 开始视频生成 ===');

    const formData = await request.formData();
    const prompt = formData.get('prompt') as string;
    const mode = formData.get('mode') as string || 'text-to-video';
    const aspectRatio = formData.get('aspectRatio') as string || '16:9';
    const duration = parseInt(formData.get('duration') as string || '5');
    const imageFile = formData.get('image') as File | null;

    console.log('请求参数:', { prompt, mode, aspectRatio, duration });

    if (!prompt && mode === 'text-to-video') {
      return NextResponse.json({ error: 'Please enter video description' }, { status: 400 });
    }

    if (!imageFile && mode === 'image-to-video') {
      return NextResponse.json({ error: 'Please upload an image for image-to-video' }, { status: 400 });
    }

    // 检查环境变量
    if (!process.env.APICORE_VIDEO_API_KEY) {
      console.log('❌ API Core AI 视频 API 密钥未配置，使用示例视频');
      return generateFallbackVideo(prompt, mode, aspectRatio, duration);
    }

    try {
      let videoUrl = '';

      if (mode === 'text-to-video') {
        // Text to Video using API Core AI veo3-fast-frames
        console.log('🎬 生成 Text to Video (veo3-fast-frames)...');

        const requestBody = {
          model: 'veo3',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          stream: false
        };

        console.log('API Core AI 请求体:', JSON.stringify(requestBody, null, 2));

        const response = await fetch(`${process.env.APICORE_VIDEO_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.APICORE_VIDEO_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('API Core AI 错误响应:', errorText);

          // 检查是否是配额不足错误
          if (response.status === 403 && errorText.includes('insufficient_user_quota')) {
            throw new Error('API 配额不足，请充值后重试');
          }

          throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        console.log('API Core AI 响应:', JSON.stringify(data, null, 2));

        // 从响应中提取视频URL
        if (data.choices?.[0]?.message?.content) {
          const content = data.choices[0].message.content;
          console.log('API 响应内容:', content);

          // 查找视频URL，支持多种格式
          // 1. 直接的 https://filesystem.site/cdn/xxx.mp4 格式
          let videoUrlMatch = content.match(/https:\/\/filesystem\.site\/cdn\/[^\s\)]+\.mp4/);

          // 2. 如果没找到，尝试查找任何 .mp4 URL
          if (!videoUrlMatch) {
            videoUrlMatch = content.match(/https:\/\/[^\s\)]+\.mp4/);
          }

          if (videoUrlMatch) {
            videoUrl = videoUrlMatch[0];
            console.log('✅ 找到视频URL:', videoUrl);
          } else {
            console.log('❌ 未找到视频URL，完整内容:', content);
            throw new Error('响应中未找到视频URL');
          }
        } else {
          console.log('❌ 无效的响应结构');
          console.log('完整响应:', JSON.stringify(data, null, 2));
          throw new Error('无效的API响应结构');
        }

      } else if (mode === 'image-to-video') {
        // Image to Video using API Core AI veo3-fast-frames
        console.log('🎬 生成 Image to Video (veo3-fast-frames)...');

        // 将图片转换为 base64
        const imageBuffer = await imageFile!.arrayBuffer();
        const imageBase64 = Buffer.from(imageBuffer).toString('base64');
        const imageDataUrl = `data:${imageFile!.type};base64,${imageBase64}`;

        const requestBody = {
          model: 'veo3',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt || 'Animate this image with natural movement'
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: imageDataUrl
                  }
                }
              ]
            }
          ],
          stream: false
        };

        console.log('API Core AI Image to Video 请求体:', JSON.stringify(requestBody, null, 2));

        const response = await fetch(`${process.env.APICORE_VIDEO_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.APICORE_VIDEO_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('API Core AI 错误响应:', errorText);

          // 检查是否是配额不足错误
          if (response.status === 403 && errorText.includes('insufficient_user_quota')) {
            throw new Error('API 配额不足，请充值后重试');
          }

          throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        console.log('API Core AI Image to Video 响应:', JSON.stringify(data, null, 2));

        // 从响应中提取视频URL
        if (data.choices?.[0]?.message?.content) {
          const content = data.choices[0].message.content;
          console.log('API 响应内容:', content);

          // 查找视频URL，支持多种格式
          // 1. 直接的 https://filesystem.site/cdn/xxx.mp4 格式
          let videoUrlMatch = content.match(/https:\/\/filesystem\.site\/cdn\/[^\s\)]+\.mp4/);

          // 2. 如果没找到，尝试查找任何 .mp4 URL
          if (!videoUrlMatch) {
            videoUrlMatch = content.match(/https:\/\/[^\s\)]+\.mp4/);
          }

          if (videoUrlMatch) {
            videoUrl = videoUrlMatch[0];
            console.log('✅ 找到视频URL:', videoUrl);
          } else {
            console.log('❌ 未找到视频URL，完整内容:', content);
            throw new Error('响应中未找到视频URL');
          }
        } else {
          console.log('❌ 无效的响应结构');
          console.log('完整响应:', JSON.stringify(data, null, 2));
          throw new Error('无效的API响应结构');
        }
      }

      console.log('✅ 视频生成成功:', videoUrl);

      return NextResponse.json({
        success: true,
        videoUrl,
        prompt,
        mode,
        aspectRatio,
        duration,
        model: 'veo3'
      });

    } catch (error: any) {
      console.error('❌ API Core AI 错误:', error);
      return generateFallbackVideo(prompt, mode, aspectRatio, duration);
    }

  } catch (error) {
    console.error('视频生成失败:', error);
    return NextResponse.json({ error: 'Video generation failed' }, { status: 500 });
  }
}

function generateFallbackVideo(prompt: string, mode: string, aspectRatio: string, duration: number) {
  console.log('🔄 使用示例视频作为回退...');

  // 使用本地占位符视频作为回退
  const fallbackVideoUrl = `/api/placeholder-video?mode=${mode}&duration=${duration}`;

  return NextResponse.json({
    success: true,
    videoUrl: fallbackVideoUrl,
    prompt,
    mode,
    aspectRatio,
    duration,
    note: '使用示例视频 (API Core AI 暂时不可用)',
    model: 'veo3'
  });
}
