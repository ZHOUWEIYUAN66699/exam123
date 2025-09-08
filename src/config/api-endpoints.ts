/**
 * API 端点配置
 * 统一管理所有 API 地址，支持代理配置
 */

// 基础配置
const API_CONFIG = {
  // 官方地址（不可用时使用代理）
  OFFICIAL_BASE_URL: 'https://api.apicore.ai',
  
  // 代理地址配置
  // 请根据你的实际代理地址修改以下配置
  PROXY_BASE_URL: process.env.NEXT_PUBLIC_API_PROXY_URL || 'https://api.apicore.ai',
  
  // 是否使用代理（默认使用代理）
  USE_PROXY: process.env.NEXT_PUBLIC_USE_PROXY !== 'false',
};

// 获取基础 URL
export const getBaseUrl = (): string => {
  return API_CONFIG.USE_PROXY ? API_CONFIG.PROXY_BASE_URL : API_CONFIG.OFFICIAL_BASE_URL;
};

// API 端点配置
export const API_ENDPOINTS = {
  // 模型列表验证端点
  MODELS: `${getBaseUrl()}/v1/models`,
  
  // Chat Completions 端点（用于文生图、图生图标准版、视频生成）
  CHAT_COMPLETIONS: `${getBaseUrl()}/v1/chat/completions`,
  
  // Images Generations 端点（用于图生图Pro版）
  IMAGES_GENERATIONS: `${getBaseUrl()}/v1/images/generations`,
};

// 常用的代理地址示例（供参考）
export const COMMON_PROXY_EXAMPLES = {
  // 示例代理地址（请替换为你的实际代理地址）
  EXAMPLE_1: 'https://your-proxy-domain.com',
  EXAMPLE_2: 'https://api-proxy.example.com',
  EXAMPLE_3: 'https://openai-proxy.your-domain.com',
  
  // 如果你有具体的代理地址，请在这里添加
  // YOUR_PROXY: 'https://your-actual-proxy-url.com',
};

// 配置验证函数
export const validateApiConfig = (): boolean => {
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

// 获取完整的端点 URL
export const getEndpointUrl = (endpoint: keyof typeof API_ENDPOINTS): string => {
  return API_ENDPOINTS[endpoint];
};

// 导出配置信息（用于调试）
export const getApiConfig = () => {
  return {
    useProxy: API_CONFIG.USE_PROXY,
    baseUrl: getBaseUrl(),
    endpoints: API_ENDPOINTS,
  };
};
