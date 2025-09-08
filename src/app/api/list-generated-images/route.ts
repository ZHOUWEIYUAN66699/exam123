import { NextRequest, NextResponse } from 'next/server';
import { readdir, stat } from 'fs/promises';
import { join } from 'path';

export async function GET() {
  try {
    console.log('=== 获取已生成的图片列表 ===');

    const generatedImagesDir = join(process.cwd(), 'public', 'generated-images');
    
    try {
      const files = await readdir(generatedImagesDir);
      const imageFiles = files.filter(file => 
        file.toLowerCase().endsWith('.png') || 
        file.toLowerCase().endsWith('.jpg') || 
        file.toLowerCase().endsWith('.jpeg') || 
        file.toLowerCase().endsWith('.webp')
      );

      console.log('找到图片文件:', imageFiles.length, '个');

      const imageList = await Promise.all(
        imageFiles.map(async (fileName) => {
          const filePath = join(generatedImagesDir, fileName);
          const stats = await stat(filePath);
          
          return {
            fileName: fileName,
            url: `/generated-images/${fileName}`,
            size: stats.size,
            createdAt: stats.birthtime,
            modifiedAt: stats.mtime
          };
        })
      );

      // 按创建时间倒序排列
      imageList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return NextResponse.json({
        success: true,
        count: imageList.length,
        images: imageList,
        directory: '/generated-images/'
      });

    } catch (dirError) {
      console.log('⚠️ 生成图片目录不存在或为空');
      
      return NextResponse.json({
        success: true,
        count: 0,
        images: [],
        directory: '/generated-images/',
        note: '暂无生成的图片'
      });
    }

  } catch (error) {
    console.error('=== 获取图片列表错误 ===');
    console.error('错误详情:', error);

    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? String(error) : undefined
    }, { status: 500 });
  }
}
