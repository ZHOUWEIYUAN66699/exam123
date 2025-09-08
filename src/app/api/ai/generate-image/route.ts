import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import OpenAI from 'openai';

// Configure API Core AI client
const apicore = new OpenAI({
  apiKey: process.env.APICORE_API_KEY,
  baseURL: process.env.APICORE_BASE_URL || 'https://api.apicore.ai/v1',
});

// Configure Cloudflare R2 client
const s3Client = new S3Client({
  region: process.env.STORAGE_REGION || 'auto',
  endpoint: process.env.STORAGE_ENDPOINT,
  credentials: {
    accessKeyId: process.env.STORAGE_ACCESS_KEY!,
    secretAccessKey: process.env.STORAGE_SECRET_KEY!,
  },
});

// 风格映射
const stylePrompts = {
  none: '',
  ghibli: 'Studio Ghibli style, watercolor painting, soft colors, dreamy atmosphere, natural lighting',
  'apple-executive': 'professional corporate portrait, clean background, business attire, executive headshot style',
  'pet-id': 'clean pet portrait, identification photo style, neutral background, clear details',
  'gouache-avatar': 'gouache painting style portrait, soft brushstrokes, artistic avatar',
  'watercolor-avatar': 'watercolor style portrait, flowing colors, artistic avatar',
  'q-style-avatar': 'cute chibi style avatar, Q-version character, kawaii design',
  'q-emoticons-avatar': 'expressive emoji style avatar, cute emoticon design',
  'anime-avatar': 'anime style portrait, manga character design, detailed anime avatar',
  'powerpuff-girls': 'The Powerpuff Girls cartoon style, simple shapes, bright colors',
  'cat-trip': 'whimsical cat adventure style, playful and colorful',
  'anime-figure': 'anime action figure style, collectible toy aesthetic, detailed figurine',
  snoopy: 'Peanuts comic style, simple line art, classic cartoon',
  'animal-crossing': 'Animal Crossing game style, cute Nintendo character design',
  watercolor: 'traditional watercolor painting, flowing colors, artistic brushstrokes',
  gouache: 'gouache painting technique, opaque watercolor, rich colors',
  'oil-painting': 'classic oil painting style, rich textures, traditional art',
  'van-gogh': 'Van Gogh post-impressionist style, swirling brushstrokes, vibrant colors',
  'pixel-art': 'retro pixel art style, 8-bit game graphics, pixelated design',
  'q-style': 'cute Q-version style, chibi character design, kawaii aesthetic',
  'enamel-badge': 'enamel pin badge style, collectible pin design, metallic finish',
  irasutoya: 'Japanese Irasutoya illustration style, simple and clean design',
  'chibi-emoji': 'chibi emoji sticker style, cute sticker design',
  '3d-cute': '3D rendered cute style, Pixar-like 3D characters',
  instax: 'Instax instant camera photo style, vintage photo aesthetic',
  disney: 'Disney animation style, classic cartoon, expressive characters, magical atmosphere',
  pixar: 'Pixar 3D animation style, colorful, family-friendly, smooth rendering',
  anime: 'anime style, manga illustration, vibrant colors, detailed character design',
  realistic: 'photorealistic, high quality photography, detailed, professional lighting',
  '4-grid-comics': 'four-panel comic style, manga comic layout',
  'action-figure-pack': 'action figure blister pack style, toy packaging aesthetic'
};

export async function POST(request: NextRequest) {
  try {
    console.log('=== Image Generation API Called ===');

    const formData = await request.formData();
    const prompt = formData.get('prompt') as string;
    const style = formData.get('style') as string || 'ghibli';
    const aspectRatio = formData.get('aspectRatio') as string || '1:1';
    const mode = formData.get('mode') as string || 'text-to-image';
    const imageFile = formData.get('image') as File | null;

    console.log('Request params:', { prompt, style, aspectRatio, mode, hasImage: !!imageFile });

    if (!prompt && mode === 'text-to-image') {
      console.log('Error: No prompt provided for text-to-image');
      return NextResponse.json({ error: 'Please enter image description' }, { status: 400 });
    }

    if (!imageFile && mode === 'image-to-image') {
      console.log('Error: No image provided for image-to-image');
      return NextResponse.json({ error: 'Please upload a reference image' }, { status: 400 });
    }

    // 构建完整的提示词
    const stylePrompt = stylePrompts[style as keyof typeof stylePrompts] || stylePrompts.ghibli;

    let fullPrompt = prompt;
    if (mode === 'text-to-image') {
      fullPrompt = `${prompt}, ${stylePrompt}`;
    } else if (mode === 'image-to-image') {
      fullPrompt = `Transform this image to: ${prompt}, ${stylePrompt}`;
    }

    // 添加宽高比信息到提示词
    fullPrompt += ` [${aspectRatio}]`;

    console.log('Generating image with prompt:', fullPrompt);

    // Enable OpenAI DALL-E API
    const USE_REAL_API = true;
    let imageUrl = '';

    if (USE_REAL_API) {
      // Real API implementation (disabled for now)
      const apiKey = process.env.APICORE_API_KEY;
      if (!apiKey) {
        return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
      }

      const chatApiUrl = process.env.APICORE_BASE_URL + '/chat/completions';
      
      try {
        const response = await fetch(chatApiUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-4o-image',
            messages: [
              {
                role: 'user',
                content: fullPrompt
              }
            ],
            stream: false
          }),
        });

        if (!response.ok) {
          const errorData = await response.text();
          console.error('APICore error:', errorData);
          return NextResponse.json({ error: 'Image generation failed' }, { status: 500 });
        }

        const data = await response.json();
        console.log('API Response:', data);

        // Extract image URL from chat response
        if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
          const content = data.choices[0].message.content;
          console.log('Response content:', content);

          // Try to extract image URL from content
          const urlMatch = content.match(/https?:\/\/[^\s\)\]\}\"\']+/i);
          if (urlMatch) {
            imageUrl = urlMatch[0];
            console.log('Extracted image URL:', imageUrl);
          } else {
            console.error('No image URL found in response content:', content);
            return NextResponse.json({ error: 'No image URL found in API response' }, { status: 500 });
          }
        } else {
          console.error('Invalid API response format:', data);
          return NextResponse.json({ error: 'Invalid API response format' }, { status: 500 });
        }
      } catch (error) {
        console.error('Fetch error:', error);
        return NextResponse.json({ error: 'Network error. Please check your connection and try again.' }, { status: 500 });
      }
    } else {
      // Use placeholder for testing
      console.log('Using placeholder image for testing');
      console.log('Style:', style, 'Prompt:', prompt);

      // Simulate realistic API delay
      await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

      // Generate different placeholder images based on style
      const styleBasedImages = {
        ghibli: [
          'https://picsum.photos/1024/1024?random=101&blur=1',
          'https://picsum.photos/1024/1024?random=102&blur=1',
          'https://picsum.photos/1024/1024?random=103&blur=1'
        ],
        anime: [
          'https://picsum.photos/1024/1024?random=201',
          'https://picsum.photos/1024/1024?random=202',
          'https://picsum.photos/1024/1024?random=203'
        ],
        realistic: [
          'https://picsum.photos/1024/1024?random=301',
          'https://picsum.photos/1024/1024?random=302',
          'https://picsum.photos/1024/1024?random=303'
        ],
        default: [
          'https://picsum.photos/1024/1024?random=401',
          'https://picsum.photos/1024/1024?random=402',
          'https://picsum.photos/1024/1024?random=403',
          'https://picsum.photos/1024/1024?random=404',
          'https://picsum.photos/1024/1024?random=405'
        ]
      };

      const images = styleBasedImages[style as keyof typeof styleBasedImages] || styleBasedImages.default;
      const randomIndex = Math.floor(Math.random() * images.length);
      imageUrl = images[randomIndex];
    }

    let publicUrl = imageUrl;

    if (USE_REAL_API) {
      // Download the generated image and upload to Cloudflare R2
      try {
        const imageResponse = await fetch(imageUrl);
        if (!imageResponse.ok) {
          return NextResponse.json({ error: 'Failed to download generated image' }, { status: 500 });
        }

        const imageBuffer = await imageResponse.arrayBuffer();

        // Upload to Cloudflare R2
        const fileName = `ai-images/${uuidv4()}.png`;
        const uploadCommand = new PutObjectCommand({
          Bucket: process.env.STORAGE_BUCKET!,
          Key: fileName,
          Body: Buffer.from(imageBuffer),
          ContentType: 'image/png',
        });

        await s3Client.send(uploadCommand);

        // Build public access URL
        publicUrl = `${process.env.STORAGE_DOMAIN}/${fileName}`;
      } catch (error) {
        console.error('Storage error:', error);
        // Continue with original URL if storage fails
      }
    }

    console.log('=== Image Generation Successful ===');
    console.log('Final image URL:', publicUrl);

    return NextResponse.json({
      success: true,
      imageUrl: publicUrl,
      prompt: fullPrompt,
      style,
      aspectRatio,
      mode
    });

  } catch (error) {
    console.error('=== Image Generation Error ===');
    console.error('Error details:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? String(error) : undefined
      },
      { status: 500 }
    );
  }
}
