module.exports = {

"[project]/.next-internal/server/app/api/gen/route/actions.js [app-rsc] (server actions loader, ecmascript)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
}}),
"[externals]/next/dist/compiled/next-server/app-route.runtime.dev.js [external] (next/dist/compiled/next-server/app-route.runtime.dev.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route.runtime.dev.js"));

module.exports = mod;
}}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}}),
"[externals]/next/dist/compiled/next-server/app-page.runtime.dev.js [external] (next/dist/compiled/next-server/app-page.runtime.dev.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page.runtime.dev.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)": (function(__turbopack_context__) {

var { g: global, __dirname, m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}}),
"[project]/src/config/api-endpoints.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
/**
 * API 端点配置
 * 统一管理所有 API 地址，支持代理配置
 */ // 基础配置
__turbopack_context__.s({
    "API_ENDPOINTS": (()=>API_ENDPOINTS),
    "COMMON_PROXY_EXAMPLES": (()=>COMMON_PROXY_EXAMPLES),
    "getApiConfig": (()=>getApiConfig),
    "getBaseUrl": (()=>getBaseUrl),
    "getEndpointUrl": (()=>getEndpointUrl),
    "validateApiConfig": (()=>validateApiConfig)
});
const API_CONFIG = {
    // 官方地址（不可用时使用代理）
    OFFICIAL_BASE_URL: 'https://api.apicore.ai',
    // 代理地址配置
    // 请根据你的实际代理地址修改以下配置
    PROXY_BASE_URL: process.env.NEXT_PUBLIC_API_PROXY_URL || 'https://api.apicore.ai',
    // 是否使用代理（默认使用代理）
    USE_PROXY: process.env.NEXT_PUBLIC_USE_PROXY !== 'false'
};
const getBaseUrl = ()=>{
    return API_CONFIG.USE_PROXY ? API_CONFIG.PROXY_BASE_URL : API_CONFIG.OFFICIAL_BASE_URL;
};
const API_ENDPOINTS = {
    // 模型列表验证端点
    MODELS: `${getBaseUrl()}/v1/models`,
    // Chat Completions 端点（用于文生图、图生图标准版、视频生成）
    CHAT_COMPLETIONS: `${getBaseUrl()}/v1/chat/completions`,
    // Images Generations 端点（用于图生图Pro版）
    IMAGES_GENERATIONS: `${getBaseUrl()}/v1/images/generations`
};
const COMMON_PROXY_EXAMPLES = {
    // 示例代理地址（请替换为你的实际代理地址）
    EXAMPLE_1: 'https://your-proxy-domain.com',
    EXAMPLE_2: 'https://api-proxy.example.com',
    EXAMPLE_3: 'https://openai-proxy.your-domain.com'
};
const validateApiConfig = ()=>{
    const baseUrl = getBaseUrl();
    if (!baseUrl || baseUrl === '') {
        console.error('❌ API 基础 URL 未配置');
        return false;
    }
    if (!baseUrl.startsWith('http')) {
        console.error('❌ API 基础 URL 格式不正确:', baseUrl);
        return false;
    }
    console.log('✅ API 配置验证通过');
    console.log('使用代理:', API_CONFIG.USE_PROXY);
    console.log('基础 URL:', baseUrl);
    return true;
};
const getEndpointUrl = (endpoint)=>{
    return API_ENDPOINTS[endpoint];
};
const getApiConfig = ()=>{
    return {
        useProxy: API_CONFIG.USE_PROXY,
        baseUrl: getBaseUrl(),
        endpoints: API_ENDPOINTS
    };
};
}}),
"[project]/src/app/api/gen/route.ts [app-route] (ecmascript)": ((__turbopack_context__) => {
"use strict";

var { g: global, __dirname } = __turbopack_context__;
{
__turbopack_context__.s({
    "GET": (()=>GET),
    "POST": (()=>POST)
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@15.2.3_@opentelemetry+api@1.9.0_react-dom@19.0.0_react@19.0.0__react@19.0.0/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$api$2d$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/config/api-endpoints.ts [app-route] (ecmascript)");
;
;
// 处理图片生成结果的通用函数
async function processImageGenerationResult(result, model, prompt, style, mode, duration) {
    console.log('✅ API 请求成功');
    console.log('响应内容预览:', result.substring(0, 500) + '...');
    // 检查响应是否为空
    if (!result || result.trim() === '') {
        console.error('❌ API 返回空响应');
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Empty response from API',
            model: model
        }, {
            status: 500
        });
    }
    // 尝试解析响应并提取图像URL
    let extractedImageUrl = '';
    let parsedResult = null;
    try {
        parsedResult = JSON.parse(result);
        console.log('解析后的响应结构:', JSON.stringify(parsedResult, null, 2).substring(0, 1000));
    } catch (parseError) {
        console.error('❌ JSON 解析失败:', parseError);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Invalid JSON response from API',
            details: result.substring(0, 200),
            model: model
        }, {
            status: 500
        });
    }
    // 检查是否有有效的响应结构
    if (!parsedResult || typeof parsedResult !== 'object') {
        console.error('❌ 无效的响应结构');
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Invalid response structure from API',
            model: model
        }, {
            status: 500
        });
    }
    // 提取图像URL - 支持 Image/Generations 格式和 Chat 格式
    if (parsedResult.data && Array.isArray(parsedResult.data) && parsedResult.data.length > 0) {
        // Image/Generations 格式响应
        const imageData = parsedResult.data[0];
        if (imageData.url) {
            extractedImageUrl = imageData.url;
            console.log('✅ 找到 Image/Generations 格式图像URL:', extractedImageUrl);
        }
    } else if (parsedResult.choices && parsedResult.choices[0] && parsedResult.choices[0].message) {
        // Chat 格式响应
        const content = parsedResult.choices[0].message.content;
        console.log('消息内容:', content);
        // 检查是否是生成失败的情况
        if (content.includes('生成失败') || content.includes('output_moderation')) {
            console.log('⚠️  内容审核失败或生成失败');
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Content moderation failed or generation failed',
                details: content,
                model: model,
                success: false
            }, {
                status: 400
            });
        }
        // 查找图像URL，优先选择 filesystem.site/cdn/ 地址
        const allImageUrls = content.match(/https?:\/\/[^\s\)\]\}\"\']+\.(jpg|jpeg|png|webp|gif)/gi) || [];
        const allUrls = content.match(/https?:\/\/[^\s\)\]\}\"\']+/gi) || [];
        // 优先级：filesystem.site/cdn/ > videos.openai.com > delivery-*.bfl.ai
        const filesystemUrl = allImageUrls.find((url)=>url.includes('filesystem.site/cdn/'));
        const openaiUrl = allImageUrls.find((url)=>url.includes('videos.openai.com'));
        const deliveryUrl = allImageUrls.find((url)=>url.includes('delivery-') && url.includes('.bfl.ai'));
        if (filesystemUrl) {
            extractedImageUrl = filesystemUrl;
            console.log('✅ 找到 filesystem.site 图像URL:', extractedImageUrl);
        } else if (openaiUrl) {
            extractedImageUrl = openaiUrl;
            console.log('✅ 找到 OpenAI 图像URL:', extractedImageUrl);
        } else if (deliveryUrl) {
            extractedImageUrl = deliveryUrl;
            console.log('✅ 找到 delivery 图像URL:', extractedImageUrl);
        } else if (allImageUrls.length > 0) {
            extractedImageUrl = allImageUrls[0];
            console.log('✅ 找到图像URL:', extractedImageUrl);
        } else if (allUrls.length > 0) {
            extractedImageUrl = allUrls[0];
            console.log('✅ 找到URL:', extractedImageUrl);
        } else {
            console.log('❌ 未找到图像URL');
        }
    } else {
        console.log('⚠️  响应结构中没有消息内容');
    }
    // 如果成功提取到图像URL，尝试上传到 Cloudflare R2（但前端只使用 filesystem.site URL）
    let r2Url = '';
    let uploadError = '';
    if (extractedImageUrl) {
        try {
            console.log('🔄 开始上传图像到 Cloudflare R2...');
            // 构建正确的内部 API URL
            const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
            const uploadResponse = await fetch(`${baseUrl}/api/upload-to-r2`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    imageUrl: extractedImageUrl,
                    prompt: prompt || 'AI Generated Image',
                    style: style || 'default',
                    mode: mode
                })
            });
            if (uploadResponse.ok) {
                const uploadResult = await uploadResponse.json();
                if (uploadResult.success) {
                    r2Url = uploadResult.r2Url;
                    console.log('✅ 图像已上传到 Cloudflare R2:', r2Url);
                } else {
                    uploadError = uploadResult.error || 'Upload failed';
                    console.error('❌ R2 上传失败:', uploadError);
                }
            } else {
                uploadError = `HTTP ${uploadResponse.status}`;
                console.error('❌ R2 上传请求失败:', uploadError);
            }
        } catch (error) {
            uploadError = error instanceof Error ? error.message : 'Unknown upload error';
            console.error('❌ R2 上传异常:', uploadError);
        }
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        success: true,
        data: result,
        duration,
        model: model,
        mode,
        version: 'standard',
        endpoint: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$api$2d$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_ENDPOINTS"].CHAT_COMPLETIONS,
        isVideoGeneration: false,
        extractedImageUrl,
        r2Url,
        uploadError: uploadError || undefined,
        hasValidStructure: !!parsedResult.choices
    });
}
// 处理异步图生图结果的专用函数
async function processAsyncImageResult(result, model, prompt, style, mode, duration) {
    console.log('✅ 异步图生图 API 请求成功');
    console.log('响应内容预览:', result.substring(0, 500) + '...');
    // 检查响应是否为空
    if (!result || result.trim() === '') {
        console.error('❌ 异步图生图 API 返回空响应');
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Empty response from async image API',
            model: model
        }, {
            status: 500
        });
    }
    // 尝试解析异步响应
    let parsedResult = null;
    try {
        parsedResult = JSON.parse(result);
        console.log('解析后的异步响应结构:', JSON.stringify(parsedResult, null, 2));
    } catch (parseError) {
        console.error('❌ 异步响应 JSON 解析失败:', parseError);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Invalid JSON response from async image API',
            details: result.substring(0, 200),
            model: model
        }, {
            status: 500
        });
    }
    // 检查是否有有效的异步响应结构
    if (!parsedResult || typeof parsedResult !== 'object') {
        console.error('❌ 无效的异步响应结构');
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Invalid response structure from async image API',
            model: model
        }, {
            status: 500
        });
    }
    // 从异步接口响应中提取任务信息 - 严格按照API文档
    let taskId = '';
    let previewUrl = '';
    let sourceUrl = '';
    if (parsedResult.id) {
        taskId = parsedResult.id;
        console.log('✅ 获取到异步任务ID:', taskId);
    }
    if (parsedResult.preview_url) {
        previewUrl = parsedResult.preview_url;
        console.log('✅ 获取到预览URL:', previewUrl);
    }
    if (parsedResult.source_url) {
        sourceUrl = parsedResult.source_url;
        console.log('✅ 获取到源URL (用于显示):', sourceUrl);
    }
    // 对于异步接口，严格按照API文档使用source_url作为图片显示地址
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        success: true,
        data: result,
        duration,
        model: model,
        mode,
        version: 'standard',
        endpoint: 'https://asyncdata.net/tran/https://api.apicore.ai/v1/chat/completions',
        isVideoGeneration: false,
        isAsyncGeneration: true,
        taskId,
        previewUrl,
        sourceUrl,
        extractedImageUrl: sourceUrl,
        r2Url: '',
        uploadError: undefined,
        hasValidStructure: !!(parsedResult.id && parsedResult.source_url)
    });
}
async function GET(request) {
    try {
        console.log('=== API Key 验证请求 ===');
        const apiKey = process.env.APICORE_API_KEY;
        if (!apiKey) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: 'API key not configured'
            }, {
                status: 500
            });
        }
        // 验证 API 配置
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$api$2d$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateApiConfig"])()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'API configuration invalid'
            }, {
                status: 500
            });
        }
        // 验证 API key 是否有效
        const response = await fetch(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$api$2d$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_ENDPOINTS"].MODELS, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Key 验证失败:', errorText);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                error: 'Invalid API key',
                details: errorText
            }, {
                status: response.status
            });
        }
        const data = await response.json();
        console.log('✅ API Key 验证成功');
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: true,
            message: 'API key is valid',
            models: data.data || [],
            availableModels: {
                textToImage: 'gpt-4o-image-async',
                textToImageNoStyle: 'gpt-4o-image-async',
                imageToImageStandard: [
                    'gpt-4o-image-async'
                ],
                imageToImagePro: 'flux-kontext-pro',
                video: 'veo3'
            },
            config: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$api$2d$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getApiConfig"])() // 添加配置信息
        });
    } catch (error) {
        console.error('API Key 验证错误:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            error: 'API key validation failed',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, {
            status: 500
        });
    }
}
async function POST(request) {
    try {
        const formData = await request.formData();
        // 获取基本参数
        const prompt = formData.get('prompt') || '一只可爱的小猫坐在花园里，阳光明媚，高质量，4K';
        let mode = formData.get('mode') || 'text-to-image'; // text-to-image, image-to-image, text-to-video, image-to-video
        const version = formData.get('version') || 'standard'; // 只支持 standard 版本
        const size = formData.get('size') || '1024x1024';
        const quality = formData.get('quality') || 'standard';
        const imageFile = formData.get('image'); // 主图片，用于图生图/图生视频
        const imageCount = parseInt(formData.get('image_count') || '1'); // 图片数量
        // 获取所有上传的图片
        const allImages = [];
        if (imageFile) {
            allImages.push(imageFile);
            // 获取额外的图片
            for(let i = 1; i < imageCount; i++){
                const additionalImage = formData.get(`image_${i}`);
                if (additionalImage) {
                    allImages.push(additionalImage);
                }
            }
        }
        // 获取样式相关参数（从组件传来）
        const style = formData.get('style') || 'ghibli';
        const aspectRatio = formData.get('aspectRatio') || '1:1';
        const color = formData.get('color') || 'vibrant-colors';
        const composition = formData.get('composition') || 'no-composition';
        console.log('=== AI 生成请求 ===');
        console.log('模式:', mode);
        console.log('版本:', version);
        console.log('提示词:', prompt);
        console.log('尺寸:', size);
        console.log('质量:', quality);
        console.log('样式:', style);
        console.log('图片数量:', allImages.length);
        console.log('主图片:', !!imageFile);
        if (allImages.length > 1) {
            console.log('额外图片:', allImages.length - 1, '张');
        }
        // 只支持标准版，去除pro版本
        if (version !== 'standard') {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Only standard version is supported. Pro version has been removed.'
            }, {
                status: 400
            });
        }
        // 根据文档重置 API 参数配置 - 标准版使用 gpt-4o + gpt-4o-image 组合
        let selectedModel = '';
        let endpoint = '';
        let isVideoGeneration = false;
        if (mode === 'text-to-image') {
            if (style === 'none') {
                // 无样式文生图：使用 gpt-4o-image-async 模型
                selectedModel = 'gpt-4o-image-async';
                endpoint = 'https://asyncdata.net/tran/https://api.apicore.ai/v1/chat/completions'; // 异步接口
                console.log('🎨 无样式文生图：使用 gpt-4o-image-async 模型');
            } else {
                // 有样式文生图：使用异步 gpt-4o-image-async 模型
                selectedModel = 'gpt-4o-image-async';
                endpoint = 'https://asyncdata.net/tran/https://api.apicore.ai/v1/chat/completions'; // 异步接口
                console.log('🎨 有样式文生图：使用异步 gpt-4o-image-async 模型');
            }
        } else if (mode === 'image-to-image') {
            // 图生图：只使用异步 gpt-4o-image-async 模型
            selectedModel = 'gpt-4o-image-async';
            endpoint = 'https://asyncdata.net/tran/https://api.apicore.ai/v1/chat/completions'; // 异步接口
        } else if (mode === 'text-to-video' || mode === 'image-to-video') {
            // 视频生成功能保持不变
            selectedModel = 'veo3';
            endpoint = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$api$2d$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_ENDPOINTS"].CHAT_COMPLETIONS;
            isVideoGeneration = true;
        } else {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Invalid mode. Supported modes: text-to-image, image-to-image, text-to-video, image-to-video'
            }, {
                status: 400
            });
        }
        console.log('选择的模型:', selectedModel);
        console.log('API 端点:', endpoint);
        // 自动修正模式：如果是image-to-image但没有图片且样式为none，改为text-to-image
        if (mode === 'image-to-image' && !imageFile && style === 'none') {
            console.log('🔧 自动修正：image-to-image无图片且无样式 -> text-to-image');
            mode = 'text-to-image';
            selectedModel = 'gpt-4o-image-async';
            endpoint = 'https://asyncdata.net/tran/https://api.apicore.ai/v1/chat/completions';
        }
        // 验证图生图/图生视频模式必须有图片
        if ((mode === 'image-to-image' || mode === 'image-to-video') && !imageFile) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Image file is required for image-to-image and image-to-video modes'
            }, {
                status: 400
            });
        }
        const apiHeaders = new Headers();
        apiHeaders.append("Authorization", "Bearer sk-9wThuNlzzK6qL6atE0AC6oWkW3CNamDfJsbGQW0Ilc0Ybnx6");
        apiHeaders.append("Content-Type", "application/json");
        // 处理图生图模式 - 使用异步 gpt-4o-image-async 接口
        console.log('🔍 检查图生图条件:', {
            mode,
            hasImageFile: !!imageFile
        });
        if (mode === 'image-to-image' && imageFile) {
            console.log('🔄 开始图生图处理（使用异步 gpt-4o-image-async）');
            // 构建图片的base64编码
            const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
            const base64Image = imageBuffer.toString('base64');
            const imageUrl = `data:${imageFile.type};base64,${base64Image}`;
            // 构建异步请求的消息内容 - 严格按照API文档格式
            let contentPrompt = `Transform this image: ${prompt}`;
            if (style && style !== 'none') {
                contentPrompt += `. Style: ${style}`;
            }
            if (color && color !== 'none') {
                contentPrompt += `, Color: ${color}`;
            }
            if (composition && composition !== 'none') {
                contentPrompt += `, Composition: ${composition}`;
            }
            if (size && size !== 'none') {
                contentPrompt += `, Size: ${size}`;
            }
            if (quality && quality !== 'none') {
                contentPrompt += `, Quality: ${quality}`;
            }
            contentPrompt += '. Generate a high-quality image.';
            const asyncMessages = [
                {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: contentPrompt
                        },
                        {
                            type: "image_url",
                            image_url: {
                                url: imageUrl
                            }
                        }
                    ]
                }
            ];
            const asyncRequestBody = {
                model: 'gpt-4o-image-async',
                stream: true,
                messages: asyncMessages
            };
            const asyncHeaders = new Headers();
            asyncHeaders.append("Authorization", "Bearer sk-9wThuNlzzK6qL6atE0AC6oWkW3CNamDfJsbGQW0Ilc0Ybnx6");
            asyncHeaders.append("Content-Type", "application/json");
            const asyncOptions = {
                method: 'POST',
                headers: asyncHeaders,
                body: JSON.stringify(asyncRequestBody)
            };
            console.log('🚀 发送异步图生图请求到 gpt-4o-image-async');
            const startTime = Date.now();
            const response = await fetch(endpoint, asyncOptions);
            const duration = Date.now() - startTime;
            console.log('📊 异步图生图请求耗时:', duration, 'ms');
            console.log('📊 异步图生图响应状态:', response.status);
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ 异步图生图失败:', errorText);
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: 'Async image generation failed',
                    details: errorText,
                    model: selectedModel
                }, {
                    status: response.status
                });
            }
            const result = await response.text();
            console.log('✅ 异步图生图请求成功');
            // 处理异步图生图结果
            return await processAsyncImageResult(result, selectedModel, prompt, style, mode, duration);
        }
        // 处理文生图模式
        if (mode === 'text-to-image') {
            if (style === 'none') {
                // 无样式文生图：使用 gpt-4o-image-async 模型
                console.log('🔄 开始无样式文生图处理（使用 gpt-4o-image-async 模型）');
                // 构建异步请求的消息内容 - 纯文字生成图片
                const contentPrompt = `Generate a high-quality, detailed image of: ${prompt}`;
                const asyncMessages = [
                    {
                        role: "user",
                        content: contentPrompt
                    }
                ];
                const asyncRequestBody = {
                    model: 'gpt-4o-image-async',
                    stream: true,
                    messages: asyncMessages
                };
                const asyncHeaders = new Headers();
                asyncHeaders.append("Authorization", "Bearer sk-9wThuNlzzK6qL6atE0AC6oWkW3CNamDfJsbGQW0Ilc0Ybnx6");
                asyncHeaders.append("Content-Type", "application/json");
                const asyncOptions = {
                    method: 'POST',
                    headers: asyncHeaders,
                    body: JSON.stringify(asyncRequestBody)
                };
                console.log('🚀 发送无样式文生图请求到 gpt-4o-image-async');
                console.log('API 端点:', endpoint);
                console.log('请求体:', JSON.stringify(asyncRequestBody, null, 2));
                const startTime = Date.now();
                const response = await fetch(endpoint, asyncOptions);
                const duration = Date.now() - startTime;
                console.log('📊 gpt-4o-image-async 请求耗时:', duration, 'ms');
                console.log('📊 gpt-4o-image-async 响应状态:', response.status);
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('❌ gpt-4o-image-async 请求失败:', errorText);
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        error: 'gpt-4o-image-async request failed',
                        details: errorText,
                        model: selectedModel
                    }, {
                        status: response.status
                    });
                }
                const result = await response.text();
                console.log('✅ gpt-4o-image-async 请求成功');
                // 处理异步图像生成结果
                return await processAsyncImageResult(result, selectedModel, prompt, style, mode, duration);
            } else {
                // 有样式文生图：使用异步接口
                console.log('🔄 开始有样式文生图处理（使用异步 gpt-4o-image-async）');
                // 构建提示词，添加样式信息
                let contentPrompt = `Generate a high-quality, vibrant, colorful image of: ${prompt}`;
                if (style && style !== 'none') {
                    contentPrompt += `. Style: ${style}`;
                }
                if (color && color !== 'none') {
                    contentPrompt += `, Color: ${color}`;
                }
                if (composition && composition !== 'none') {
                    contentPrompt += `, Composition: ${composition}`;
                }
                contentPrompt += '.';
                // 使用异步接口格式
                const messages = [
                    {
                        role: "user",
                        content: contentPrompt
                    }
                ];
                const requestBody = {
                    model: selectedModel,
                    messages: messages,
                    max_tokens: 4000,
                    temperature: 0.7
                };
                const requestOptions = {
                    method: 'POST',
                    headers: apiHeaders,
                    body: JSON.stringify(requestBody)
                };
                console.log('🚀 发送异步文生图请求到 gpt-4o-image-async');
                const startTime = Date.now();
                const response = await fetch(endpoint, requestOptions);
                const duration = Date.now() - startTime;
                console.log('📊 异步文生图请求耗时:', duration, 'ms');
                console.log('📊 异步文生图响应状态:', response.status);
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('❌ 异步文生图失败:', errorText);
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        error: 'Async text-to-image generation failed',
                        details: errorText,
                        model: selectedModel
                    }, {
                        status: response.status
                    });
                }
                const result = await response.text();
                console.log('✅ 异步文生图请求成功');
                // 处理异步文生图结果
                return await processAsyncImageResult(result, selectedModel, prompt, style, mode, duration);
            }
        }
        // 处理其他模式 - 使用聊天接口
        let messages = [];
        // 构建请求体
        let requestBody = {
            model: selectedModel,
            messages: messages,
            max_tokens: 4000,
            temperature: 0.7
        };
        let requestOptions = {
            method: 'POST',
            headers: apiHeaders,
            body: JSON.stringify(requestBody)
        };
        // 处理视频生成模式
        if (isVideoGeneration) {
            let contentPrompt = '';
            if (mode === 'text-to-video') {
                contentPrompt = `Generate a high-quality video of: ${prompt}. Duration: 5-10 seconds, smooth motion, vibrant colors.`;
            } else if (mode === 'image-to-video' && imageFile) {
                const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
                const base64Image = imageBuffer.toString('base64');
                const imageUrl = `data:${imageFile.type};base64,${base64Image}`;
                contentPrompt = `Generate a video based on this image: ${prompt}. Duration: 5-10 seconds, smooth motion.`;
                messages = [
                    {
                        role: "user",
                        content: [
                            {
                                type: "text",
                                text: contentPrompt
                            },
                            {
                                type: "image_url",
                                image_url: {
                                    url: imageUrl
                                }
                            }
                        ]
                    }
                ];
            }
            // 更新视频生成的请求体
            requestBody = {
                model: selectedModel,
                messages: messages,
                max_tokens: 4000,
                temperature: 0.7
            };
            requestOptions = {
                method: 'POST',
                headers: apiHeaders,
                body: JSON.stringify(requestBody)
            };
        }
        console.log('请求配置完成');
        const startTime = Date.now();
        const response = await fetch(endpoint, requestOptions);
        const duration = Date.now() - startTime;
        console.log('请求耗时:', duration, 'ms');
        console.log('响应状态:', response.status);
        const result = await response.text();
        if (!response.ok) {
            console.error('API 错误响应:', result);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'API request failed',
                details: result,
                model: selectedModel
            }, {
                status: response.status
            });
        }
        // 使用通用的图片生成结果处理函数
        return await processImageGenerationResult(result, selectedModel, prompt, style, mode, duration);
    } catch (error) {
        console.error('API Error:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$15$2e$2$2e$3_$40$opentelemetry$2b$api$40$1$2e$9$2e$0_react$2d$dom$40$19$2e$0$2e$0_react$40$19$2e$0$2e$0_$5f$react$40$19$2e$0$2e$0$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Internal server error',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, {
            status: 500
        });
    }
}
}}),

};

//# sourceMappingURL=%5Broot%20of%20the%20server%5D__66413112._.js.map