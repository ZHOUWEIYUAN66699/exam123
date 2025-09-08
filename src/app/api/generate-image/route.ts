import { NextRequest, NextResponse } from 'next/server';
import https from 'https';
import { URL } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// 强制使用Node.js Runtime而不是Edge Runtime（解决fetch failed问题）
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// 使用Node.js原生https模块替代fetch来解决网络问题
function makeHttpsRequest(url: string, options: {
  method: string;
  headers: Record<string, string>;
  body?: string | Buffer;
  timeout?: number;
}): Promise<{
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<any>;
  text: () => Promise<string>;
}> {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || 443,
      path: urlObj.pathname + urlObj.search,
      method: options.method,
      headers: {
        ...options.headers,
        'Content-Length': options.body ?
          (Buffer.isBuffer(options.body) ? options.body.length : Buffer.byteLength(options.body)) : 0,
      },
      timeout: options.timeout || 300000, // 5分钟默认超时
    };

    console.log('🔧 使用原生HTTPS请求:', {
      hostname: requestOptions.hostname,
      path: requestOptions.path,
      method: requestOptions.method,
      timeout: requestOptions.timeout
    });

    const req = https.request(requestOptions, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        const response = {
          ok: res.statusCode! >= 200 && res.statusCode! < 300,
          status: res.statusCode!,
          statusText: res.statusMessage || '',
          json: async () => {
            try {
              return JSON.parse(data);
            } catch (e) {
              throw new Error(`Invalid JSON response: ${data.substring(0, 100)}...`);
            }
          },
          text: async () => data,
        };
        resolve(response);
      });
    });

    req.on('error', (error) => {
      console.log('❌ HTTPS请求错误:', error.message);
      reject(new Error(`HTTPS request failed: ${error.message}`));
    });

    req.on('timeout', () => {
      console.log('⏰ HTTPS请求超时');
      req.destroy();
      reject(new Error('HTTPS request timeout'));
    });

    if (options.body) {
      req.write(options.body);
    }

    req.end();
  });
}

// 使用curl作为备用方案
async function makeCurlRequest(url: string, options: {
  method: string;
  headers: Record<string, string>;
  body?: string;
}): Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<any>;
  text: () => Promise<string>;
}> {
  const headersArray = Object.entries(options.headers).map(([key, value]) => `-H "${key}: ${value}"`);
  const headersString = headersArray.join(' ');

  const curlCommand = `curl -s -w "\\n%{http_code}" -X ${options.method} ${headersString} -d '${options.body}' "${url}"`;

  console.log('🔧 使用curl备用方案');

  try {
    const { stdout, stderr } = await execAsync(curlCommand, {
      timeout: 300000, // 5分钟超时
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });

    if (stderr) {
      console.log('⚠️ curl stderr:', stderr);
    }

    // 分离响应体和状态码
    const lines = stdout.trim().split('\n');
    const statusCode = parseInt(lines[lines.length - 1]);
    const responseBody = lines.slice(0, -1).join('\n');

    console.log('✅ curl响应状态:', statusCode);
    console.log('📝 curl响应长度:', responseBody.length);

    return {
      ok: statusCode >= 200 && statusCode < 300,
      status: statusCode,
      json: async () => {
        try {
          return JSON.parse(responseBody);
        } catch (e) {
          throw new Error(`Invalid JSON from curl: ${responseBody.substring(0, 200)}...`);
        }
      },
      text: async () => responseBody,
    };
  } catch (error) {
    console.log('❌ curl请求失败:', error);
    throw new Error(`Curl request failed: ${error}`);
  }
}

// 风格映射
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
    console.log('=== 开始图片生成 ===');

    // 检查Content-Type并相应解析请求体
    const contentType = request.headers.get('content-type') || '';
    console.log('Content-Type:', contentType);

    let prompt: string;
    let style: string;
    let aspectRatio: string;
    let mode: string;
    let formData: FormData | null = null;

    if (contentType.includes('application/json')) {
      console.log('📦 解析JSON请求');
      const body = await request.json();
      prompt = body.prompt || '';
      style = body.style || 'ghibli';
      aspectRatio = body.aspectRatio || '1:1';
      mode = body.mode || 'text-to-image';
    } else {
      console.log('📦 解析FormData请求');
      formData = await request.formData();
      prompt = formData.get('prompt') as string;
      style = formData.get('style') as string || 'ghibli';
      aspectRatio = formData.get('aspectRatio') as string || '1:1';
      mode = formData.get('mode') as string || 'text-to-image';
    }

    // 图生图和文生图都使用 gpt-4o-image 模型
    const model = 'gpt-4o-image';

    console.log('请求参数:', { prompt, style, aspectRatio, mode, model });

    if (!prompt) {
      return NextResponse.json({
        success: false,
        error: 'Please enter image description'
      }, { status: 400 });
    }

    // 检查API密钥
    if (!process.env.APICORE_API_KEY) {
      console.error('❌ APICORE_API_KEY 未配置');
      return NextResponse.json({
        success: false,
        error: 'API key not configured'
      }, { status: 500 });
    }



    // 构建完整的提示词 - 专门为图片生成优化
    const stylePrompt = stylePrompts[style as keyof typeof stylePrompts] || '';
    let fullPrompt = prompt;

    // 添加样式提示词
    if (stylePrompt) {
      fullPrompt += `, ${stylePrompt}`;
    }

    // 添加宽高比要求
    const aspectRatioPrompt = aspectRatio === '3:2' ? ', wide landscape format' :
                             aspectRatio === '2:3' ? ', tall portrait format' :
                             ', square format';
    fullPrompt += aspectRatioPrompt;

    // 添加高质量要求
    fullPrompt += ', high quality, detailed, vibrant colors, professional artwork';

    console.log('完整提示词:', fullPrompt);

    // 检查是否有上传的图片和mask（仅对FormData请求）
    let imageFile: File | null = null;
    let maskFile: File | null = null;

    if (formData) {
      // 只有FormData请求才会有文件
      imageFile = formData.get('image') as File | null;
      maskFile = formData.get('mask') as File | null;
    }

    const isEditMode = !!maskFile; // 如果有mask文件，则是编辑模式

    // 根据模式构建不同的API请求
    let requestBody: any;
    let apiEndpoint: string;
    let isMultipartRequest = false;
    let requestContentType = 'application/json'; // 默认Content-Type

    if (imageFile && (mode === 'image-to-image' || isEditMode)) {
      if (isEditMode) {
        console.log('✏️ 图片编辑模式 - 使用 gpt-4o-image 图片编辑API');
        console.log('📁 图片文件:', imageFile.name, imageFile.size, '字节');
        console.log('🎭 Mask文件:', maskFile?.name, maskFile?.size, '字节');
      } else {
        console.log('📸 图生图模式 - 使用 gpt-4o-image 图片编辑API');
        console.log('📁 文件名:', imageFile.name);
        console.log('📊 文件大小:', imageFile.size);
      }

      // 使用图片编辑API端点
      apiEndpoint = 'https://api.apicore.ai/v1/images/edits';
      isMultipartRequest = true;

      // 构建multipart/form-data请求体（手动构建）
      const boundary = '----formdata-boundary-' + Math.random().toString(36);
      const imageBuffer = await imageFile.arrayBuffer();
      const imageData = Buffer.from(imageBuffer);

      let multipartBody = '';

      // 添加文本字段 - 根据APICore文档规范
      const fields = {
        'prompt': fullPrompt,
        'model': model,
        'n': '1',
        'response_format': 'url',
        'user': '' // 根据文档添加user字段
      };

      for (const [name, value] of Object.entries(fields)) {
        multipartBody += `--${boundary}\r\n`;
        multipartBody += `Content-Disposition: form-data; name="${name}"\r\n\r\n`;
        multipartBody += `${value}\r\n`;
      }

      // 添加图片文件
      multipartBody += `--${boundary}\r\n`;
      multipartBody += `Content-Disposition: form-data; name="image"; filename="${imageFile.name}"\r\n`;
      multipartBody += `Content-Type: ${imageFile.type}\r\n\r\n`;

      // 将文本部分转换为Buffer，然后与图片数据合并
      const textBuffer = Buffer.from(multipartBody, 'utf8');
      let finalBody = Buffer.concat([textBuffer, imageData]);

      // 如果有mask文件，添加mask
      if (maskFile) {
        const maskBuffer = await maskFile.arrayBuffer();
        const maskData = Buffer.from(maskBuffer);

        const maskPart = Buffer.from(`\r\n--${boundary}\r\n` +
          `Content-Disposition: form-data; name="mask"; filename="${maskFile.name}"\r\n` +
          `Content-Type: ${maskFile.type}\r\n\r\n`, 'utf8');

        finalBody = Buffer.concat([finalBody, maskPart, maskData]);
      }

      const endBoundary = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
      requestBody = Buffer.concat([finalBody, endBoundary]);

      // 设置正确的Content-Type
      requestContentType = `multipart/form-data; boundary=${boundary}`;

      console.log('✅ gpt-4o-image请求构建完成', isEditMode ? '(编辑模式)' : '(图生图模式)');
    } else {
      console.log('📝 文生图模式 - 使用GPT-4o-image Chat API');

      // 对于文生图，使用 Chat API（因为 Images API 可能不支持）
      apiEndpoint = 'https://api.apicore.ai/v1/chat/completions';

      requestBody = {
        model: model,
        stream: false,
        messages: [
          {
            role: 'user',
            content: fullPrompt
          }
        ],
        max_tokens: 4000,
        temperature: 0.7
      };

      requestContentType = 'application/json';
      isMultipartRequest = false;

      console.log('✅ GPT-4o-image文生图请求构建完成 (Chat API)');
    }

    console.log('APICore请求体:', JSON.stringify(requestBody, null, 2));

    // 使用原生HTTPS的内置超时机制，不需要AbortController

    // 添加重试机制来处理网络不稳定问题
    const maxRetries = 3;
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🌐 发送请求到APICore ${model}... (尝试 ${attempt}/${maxRetries})`);
        console.log('🔗 API端点:', apiEndpoint);
        console.log('🔑 API Key:', process.env.APICORE_API_KEY ? `${process.env.APICORE_API_KEY.substring(0, 10)}...` : 'Missing');
        const startTime = Date.now();

        // 尝试使用fetch API进行请求
        let response;
        try {
          console.log('🔧 尝试fetch API...');

          let fetchOptions: any = {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${process.env.APICORE_API_KEY}`,
              'User-Agent': 'imaginfree/1.0',
            },
          };

          if (isMultipartRequest) {
            // multipart/form-data请求（图生图）
            fetchOptions.body = requestBody; // Buffer对象
            fetchOptions.headers['Content-Type'] = requestContentType; // 手动设置Content-Type
          } else {
            // JSON请求（文生图）
            fetchOptions.headers['Content-Type'] = 'application/json';
            fetchOptions.body = JSON.stringify(requestBody);
          }

          const fetchResponse = await fetch(apiEndpoint, fetchOptions);

          // 转换为我们期望的响应格式
          response = {
            ok: fetchResponse.ok,
            status: fetchResponse.status,
            statusText: fetchResponse.statusText,
            json: async () => await fetchResponse.json(),
            text: async () => await fetchResponse.text(),
          };
        } catch (fetchError) {
          console.log('❌ fetch失败，尝试curl备用方案:', fetchError instanceof Error ? fetchError.message : String(fetchError));

          if (isMultipartRequest) {
            // 对于multipart请求，尝试使用原生 https 模块作为备用方案
            console.log('🔧 multipart请求fetch失败，尝试原生https模块...');

            try {
              response = await makeHttpsRequest(apiEndpoint, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${process.env.APICORE_API_KEY}`,
                  'User-Agent': 'imaginfree/1.0',
                  'Content-Type': requestContentType,
                },
                body: requestBody, // 直接传递 Buffer
                timeout: 120000 // 2分钟超时
              });

              console.log('✅ 原生https请求成功');
            } catch (httpsError) {
              console.log('❌ 原生https请求也失败:', httpsError instanceof Error ? httpsError.message : String(httpsError));

              // 如果是开发环境，提供占位符
              if (process.env.NODE_ENV === 'development') {
                console.log('🔧 开发环境：提供图生图占位符');

                // 创建一个基于提示词的占位符URL
                const aspectRatioMap: Record<string, string> = {
                  '1:1': '512x512',
                  '16:9': '512x288',
                  '9:16': '288x512',
                  '4:3': '512x384',
                  '3:4': '384x512'
                };

                const dimensions = aspectRatioMap[aspectRatio] || '512x512';
                const placeholderUrl = `https://picsum.photos/${dimensions}?random=${Date.now()}`;

                return NextResponse.json({
                  success: true,
                  imageUrl: placeholderUrl,
                  originalUrl: placeholderUrl,
                  prompt: fullPrompt,
                  style,
                  aspectRatio,
                  mode: isEditMode ? 'image-edit' : mode,
                  model: 'development-placeholder',
                  urlType: 'placeholder',
                  downloaded: false,
                  note: `开发环境占位符 - ${isEditMode ? '图片编辑' : '图生图'}API暂时不可用`,
                  isRealImage: false,
                  isDevelopmentPlaceholder: true,
                  isEditMode: isEditMode,
                  warning: '这是开发环境的占位符图片，生产环境中请确保API服务正常运行'
                });
              }

              throw new Error(`图生图服务连接失败：${httpsError instanceof Error ? httpsError.message : String(httpsError)}`);
            }
          } else {
            // JSON请求可以使用curl备用方案
            let curlOptions: any = {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${process.env.APICORE_API_KEY}`,
                'User-Agent': 'imaginfree/1.0',
                'Accept': 'application/json',
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(requestBody),
            };

            response = await makeCurlRequest(apiEndpoint, curlOptions);
          }
        }

        const duration = Date.now() - startTime;

        console.log('API响应状态:', response.status);
        console.log('响应时间:', duration, 'ms');

        // 简化响应头记录
        console.log('响应头: 已省略');

        if (!response.ok) {
          const errorText = await response.text();
          console.log('❌ API错误响应:', errorText);
          
          // 检查是否是配额不足错误
          if (response.status === 403 && errorText.includes('insufficient_user_quota')) {
            console.log('💳 APICore配额不足，需要充值');
            throw new Error('APICore配额不足，请充值后重试');
          }

          // 检查是否是安全系统拒绝
          if (response.status === 400 && errorText.includes('safety system')) {
            console.log('🛡️ 内容被安全系统拒绝');
            throw new Error('内容被安全系统拒绝，请使用更温和的描述词语');
          }

          throw new Error(`API请求失败: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ API响应成功');
        console.log('响应数据结构:', {
          hasChoices: !!data.choices,
          hasData: !!data.data,
          model: data.model || model
        });

        let content = '';

        // 根据API类型处理不同的响应格式
        if ((mode === 'image-to-image' || isEditMode) && isMultipartRequest) {
          // 图片编辑API响应格式
          console.log('📋 处理图片编辑API响应', isEditMode ? '(编辑模式)' : '(图生图模式)');
          if (data.data && data.data.length > 0) {
            // 图片编辑API返回的是图片URL数组
            content = data.data.map((item: any) => item.url || item).join('\n');
            console.log('图片编辑API响应内容:', content);
          } else {
            console.log('❌ 图片编辑API响应格式无效:', data);
            throw new Error('图片编辑API响应中未找到图片数据');
          }
        } else {
          // GPT-4o-image Chat API响应格式
          console.log('📋 处理GPT-4o-image Chat响应');
          if (data.choices && data.choices[0] && data.choices[0].message) {
            content = data.choices[0].message.content;
            console.log('Chat响应内容长度:', content.length);
            console.log('完整响应内容:', content);
          } else {
            console.log('❌ Chat API响应格式无效:', data);
            throw new Error('Chat API响应中未找到消息内容');
          }
        }

        // 提取所有可能的图片URL
        const allUrlPattern = /https?:\/\/[^\s\)\]\}\"\'<>\n\r]+\.(?:jpg|jpeg|png|webp|gif)/gi;
        const allMatches = content.match(allUrlPattern) || [];

        console.log('🔍 找到的所有图片URL:', allMatches);

        let imageUrl = null;
        let isFilesystemSite = false;

        if (allMatches.length > 0) {
          // 优先级排序：强制选择代理地址
          const prioritizedUrls = allMatches.sort((a, b) => {
            const aIsProxy = a.includes('filesystem.site');
            const bIsProxy = b.includes('filesystem.site');

            // filesystem.site 代理地址优先级最高
            if (aIsProxy && !bIsProxy) return -1;
            if (!aIsProxy && bIsProxy) return 1;

            // 排除官方OpenAI地址（优先级最低）
            const aIsOpenAI = a.includes('openai.com') || a.includes('oaidalleapiprodscus.blob.core.windows.net');
            const bIsOpenAI = b.includes('openai.com') || b.includes('oaidalleapiprodscus.blob.core.windows.net');

            if (aIsOpenAI && !bIsOpenAI) return 1;
            if (!aIsOpenAI && bIsOpenAI) return -1;

            return 0;
          });

          console.log('📋 按优先级排序的URL:', prioritizedUrls);

          // 选择优先级最高的URL
          if (prioritizedUrls.length > 0) {
            imageUrl = prioritizedUrls[0]!.trim();
            isFilesystemSite = imageUrl.includes('filesystem.site');
          } else {
            throw new Error('未找到有效的图片URL');
          }

          console.log('✅ 最终选择的图片URL:', imageUrl);
          console.log('✅ 是否为代理地址:', isFilesystemSite);

          // 如果选择的不是代理地址，记录警告
          if (!isFilesystemSite) {
            console.log('⚠️ 警告：未找到代理地址，使用了非代理URL');
          }
        }

        if (imageUrl) {
          // 强制要求代理地址
          if (!isFilesystemSite) {
            console.log('❌ 拒绝非代理地址:', imageUrl);
            return NextResponse.json({
              error: '图片生成失败：未获取到代理地址，只接受filesystem.site代理URL',
              success: false,
              foundUrl: imageUrl,
              allUrls: allMatches
            }, { status: 500 });
          }

          const urlType = 'filesystem.site';
          const note = 'Real AI generated image via filesystem.site proxy CDN';

          console.log('✅ 成功获取代理图片地址:', imageUrl);
          console.log('✅ 地址类型:', urlType);

          // 返回代理地址 - 绝不返回占位图或官方地址
          return NextResponse.json({
            success: true,
            imageUrl: imageUrl,
            originalUrl: imageUrl,
            prompt: fullPrompt,
            style,
            aspectRatio,
            mode: isEditMode ? 'image-edit' : mode,
            duration: duration,
            model: model, // 使用动态模型
            urlType: urlType,
            downloaded: false,
            note: note,
            isRealImage: true,
            isProxyUrl: true, // 标记这是代理地址
            isEditMode: isEditMode // 标记是否为编辑模式
          });
        } else {
          console.log('❌ 未找到有效的图片URL');
          console.log('完整响应内容:', content);

          // 绝对不返回占位图，而是返回错误
          return NextResponse.json({
            error: '图片生成失败：API响应中未包含有效的图片URL',
            success: false,
            content: content.substring(0, 1000), // 返回部分内容用于调试
            allFoundUrls: allMatches
          }, { status: 500 });
        }

      } catch (fetchError) {
        lastError = fetchError;

        const errorMessage = fetchError instanceof Error ? fetchError.message : String(fetchError);
        console.log(`❌ API请求失败 (尝试 ${attempt}/${maxRetries}):`, errorMessage);

        // 检查是否是超时错误
        if (fetchError instanceof Error && fetchError.name === 'AbortError') {
          console.log('⏰ API请求超时 (5分钟)');
          return NextResponse.json({
            error: '图片生成超时：请求超过5分钟限制',
            success: false
          }, { status: 408 });
        }

        // 检查是否是配额不足
        if (errorMessage.includes('配额不足') || errorMessage.includes('insufficient_user_quota')) {
          return NextResponse.json({
            error: 'APICore配额不足，请充值后重试',
            success: false
          }, { status: 402 });
        }

        // 如果不是最后一次尝试，等待后重试
        if (attempt < maxRetries) {
          const waitTime = attempt * 2; // 2秒、4秒
          console.log(`⏳ 等待 ${waitTime} 秒后重试...`);
          await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
          continue;
        }

        // 所有重试都失败
        console.log('❌ 所有重试都失败了');
        break;
      }
    }

    // 如果到这里，说明所有重试都失败了
    const finalErrorMessage = lastError instanceof Error ? lastError.message : String(lastError);

    console.log('❌ 所有网络请求方法都失败了');
    console.log('🔍 可能的原因:');
    console.log('1. APICore服务暂时不可用');
    console.log('2. 网络连接问题');
    console.log('3. API密钥问题');
    console.log('4. 防火墙或代理阻止连接');

    // 提供详细的错误信息和建议
    return NextResponse.json({
      error: `图片生成服务暂时不可用`,
      details: `网络连接失败：${finalErrorMessage}`,
      suggestions: [
        '请检查网络连接',
        '稍后重试',
        '如果问题持续，请联系技术支持'
      ],
      retries: maxRetries,
      success: false,
      timestamp: new Date().toISOString()
    }, { status: 503 }); // 503 Service Unavailable

  } catch (error) {
    console.error('=== 图片生成错误 ===');
    console.error('错误详情:', error);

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
