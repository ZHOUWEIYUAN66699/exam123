import { NextRequest, NextResponse } from 'next/server';

// 简化的风格映射
const stylePrompts = {
  none: '',
  ghibli: 'Studio Ghibli style, watercolor painting, soft colors, dreamy atmosphere, natural lighting',
  anime: 'anime style, vibrant colors, detailed character design, Japanese animation aesthetic',
  realistic: 'photorealistic, high detail, professional photography, natural lighting',
  disney: 'Disney animation style, classic cartoon, expressive characters, magical atmosphere',
  watercolor: 'traditional watercolor painting, flowing colors, artistic brushstrokes',
  'oil-painting': 'classic oil painting style, rich textures, traditional art',
};

export async function POST(request: NextRequest) {
  try {
    console.log('=== GPT-4o-image进度生成 ===');

    const formData = await request.formData();
    const prompt = formData.get('prompt') as string;
    const style = formData.get('style') as string || 'ghibli';
    const aspectRatio = formData.get('aspectRatio') as string || '1:1';
    const mode = formData.get('mode') as string || 'text-to-image';

    console.log('请求参数:', { prompt, style, aspectRatio, mode });

    if (!prompt && mode === 'text-to-image') {
      return NextResponse.json({ error: 'Please enter image description' }, { status: 400 });
    }

    // 构建完整的提示词
    const stylePrompt = stylePrompts[style as keyof typeof stylePrompts] || '';
    const fullPrompt = stylePrompt ? `${prompt}, ${stylePrompt}` : prompt;

    console.log('完整提示词:', fullPrompt);

    // 使用GPT-4o-image模型
    const requestBody = {
      model: 'gpt-4o-image',
      stream: false,
      messages: [
        {
          role: 'user',
          content: fullPrompt
        }
      ]
    };

    console.log('请求体:', JSON.stringify(requestBody, null, 2));

    // 创建超时控制
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 120000); // 120秒超时

    try {
      console.log('🌐 发送请求到API Core AI...');
      const startTime = Date.now();
      
      const response = await fetch('https://api.apicore.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.APICORE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const duration = Date.now() - startTime;

      console.log('API响应状态:', response.status);
      console.log('响应时间:', duration, 'ms');
      console.log('响应头:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.log('❌ API错误响应:', errorText);
        throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ API响应成功');
      console.log('响应数据结构:', {
        choices: data.choices ? data.choices.length : 0,
        usage: data.usage,
        model: data.model
      });

      // 处理GPT-4o-image响应
      if (data.choices && data.choices[0] && data.choices[0].message) {
        const content = data.choices[0].message.content;
        console.log('响应内容长度:', content.length);
        console.log('响应内容预览:', content.substring(0, 200) + '...');

        // 尝试提取图片URL（支持多种格式）
        const urlPatterns = [
          /https?:\/\/[^\s\)\]\}\"\']+\.(jpg|jpeg|png|webp|gif)/gi,
          /https?:\/\/videos\.openai\.com\/[^\s\)\]\}\"\']+/gi,
          /https?:\/\/filesystem\.site\/[^\s\)\]\}\"\']+/gi
        ];

        let imageUrl = null;
        for (const pattern of urlPatterns) {
          const matches = content.match(pattern);
          if (matches && matches.length > 0) {
            imageUrl = matches[0];
            console.log('✅ 找到图片URL:', imageUrl);
            break;
          }
        }

        if (imageUrl) {
          return NextResponse.json({
            success: true,
            imageUrl: imageUrl,
            prompt: fullPrompt,
            style,
            aspectRatio,
            mode,
            duration: duration,
            model: 'gpt-4o-image',
            progress: 100
          });
        } else {
          console.log('❌ 未找到图片URL');
          console.log('完整内容:', content);
          throw new Error('响应中未找到图片URL');
        }
      } else {
        console.log('❌ 无效的响应结构');
        console.log('完整响应:', JSON.stringify(data, null, 2));
        throw new Error('无效的API响应结构');
      }

    } catch (fetchError) {
      clearTimeout(timeoutId);
      
      const errorMessage = fetchError instanceof Error ? fetchError.message : String(fetchError);
      
      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        console.log('⏰ API请求超时 (120秒)');
      } else {
        console.log('❌ 网络错误:', errorMessage);
      }
      
      console.log('❌ API Core AI失败:', errorMessage);

      // 回退到示例图片
      console.log('🔄 使用示例图片作为回退...');
      
      const fallbackImageUrl = `/api/placeholder-image?style=${style}&index=1`;

      let noteMessage = '使用示例图片 (API暂时不可用)';

      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        noteMessage = '使用示例图片 (API响应超时，已设置120秒超时限制)';
      } else if (errorMessage.includes('fetch failed')) {
        noteMessage = '使用示例图片 (网络连接问题)';
      }

      return NextResponse.json({
        success: true,
        imageUrl: fallbackImageUrl,
        prompt: fullPrompt,
        style,
        aspectRatio,
        mode,
        note: noteMessage,
        timeout: '120秒',
        model: 'gpt-4o-image',
        progress: 100
      });
    }

  } catch (error) {
    console.error('=== 进度图片生成错误 ===');
    console.error('错误详情:', error);

    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? String(error) : undefined
    }, { status: 500 });
  }
}

// 进度查询端点
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const taskId = searchParams.get('taskId');
  
  if (!taskId) {
    return NextResponse.json({ error: 'Task ID required' }, { status: 400 });
  }

  // 模拟进度查询
  const progress = Math.min(100, Math.floor(Math.random() * 100) + 1);
  
  return NextResponse.json({
    taskId,
    progress,
    status: progress === 100 ? 'completed' : 'processing',
    message: progress === 100 ? '生成完成' : `生成中... ${progress}%`
  });
}
