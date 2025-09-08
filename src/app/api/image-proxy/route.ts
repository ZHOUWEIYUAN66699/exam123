import { NextRequest, NextResponse } from 'next/server';

// 图片代理端点，解决CORS和图片访问问题
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    let imageUrl = searchParams.get('url');

    if (!imageUrl) {
      return NextResponse.json({ error: 'Missing image URL' }, { status: 400 });
    }

    // 处理URL解码
    try {
      imageUrl = decodeURIComponent(imageUrl);
      console.log('🖼️ 代理图片请求 (解码后):', imageUrl);
    } catch (decodeError) {
      console.log('🖼️ 代理图片请求 (原始):', imageUrl);
    }

    // 获取图片
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ImageProxy/1.0)',
        'Accept': 'image/*',
      },
    });

    if (!response.ok) {
      console.log('❌ 图片获取失败:', response.status, response.statusText);
      return NextResponse.json({ error: 'Failed to fetch image' }, { status: response.status });
    }

    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/png';

    console.log('✅ 图片代理成功, 大小:', imageBuffer.byteLength, 'bytes');

    // 返回图片数据
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': imageBuffer.byteLength.toString(),
        'Cache-Control': 'public, max-age=3600', // 缓存1小时
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });

  } catch (error) {
    console.error('🚨 图片代理错误:', error);
    
    return NextResponse.json({
      error: 'Image proxy failed',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
