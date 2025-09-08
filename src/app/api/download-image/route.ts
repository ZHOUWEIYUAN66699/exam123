import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, filename, imageUrl, prompt, style } = body;

    // 支持两种模式：代理下载和本地保存
    const targetUrl = url || imageUrl;
    const targetFilename = filename || `generated-image-${Date.now()}.png`;

    if (!targetUrl) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    console.log('🔄 代理下载图片:', targetUrl);

    // 获取图片
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'image/*,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      }
    });

    if (!response.ok) {
      console.error('❌ 代理下载失败:', response.status, response.statusText);
      return NextResponse.json({
        error: `Failed to fetch image: ${response.status} ${response.statusText}`
      }, { status: response.status });
    }

    // 获取内容类型
    const contentType = response.headers.get('content-type') || 'image/png';

    // 获取图片数据
    const imageBuffer = await response.arrayBuffer();

    console.log('✅ 代理下载成功:', {
      url: targetUrl.substring(0, 100) + '...',
      contentType,
      size: imageBuffer.byteLength
    });

    // 如果是代理下载模式（有filename参数），直接返回图片数据
    if (filename) {
      return new NextResponse(imageBuffer, {
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `attachment; filename="${targetFilename}"`,
          'Content-Length': imageBuffer.byteLength.toString(),
        },
      });
    }

    // 如果是本地保存模式，返回JSON响应
    return NextResponse.json({
      success: true,
      originalUrl: targetUrl,
      fileName: targetFilename,
      fileSize: imageBuffer.byteLength,
      prompt: prompt,
      style: style,
      savedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ 代理下载错误:', error);
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: '图片代理下载API',
    usage: 'POST请求，支持两种模式',
    modes: {
      proxy: {
        description: '代理下载模式 - 直接返回图片文件',
        parameters: { url: 'string', filename: 'string' },
        example: { url: 'https://example.com/image.png', filename: 'image.png' }
      },
      info: {
        description: '信息模式 - 返回图片信息JSON',
        parameters: { imageUrl: 'string', prompt: 'string?', style: 'string?' },
        example: { imageUrl: 'https://example.com/image.png', prompt: 'sunset', style: 'anime' }
      }
    }
  });
}
