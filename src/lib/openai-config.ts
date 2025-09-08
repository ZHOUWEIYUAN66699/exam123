import OpenAI from 'openai';

// OpenAI 配置
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 可用的 GPT 模型列表（按性能排序）
export const GPT_MODELS = {
  // GPT-4 系列 - 最强性能
  'gpt-4o': {
    name: 'GPT-4o',
    description: '最新的 GPT-4 优化版本，速度更快，成本更低',
    maxTokens: 128000,
    costPer1kTokens: { input: 0.005, output: 0.015 }
  },
  'gpt-4-turbo': {
    name: 'GPT-4 Turbo',
    description: '高性能 GPT-4 模型，支持更长上下文',
    maxTokens: 128000,
    costPer1kTokens: { input: 0.01, output: 0.03 }
  },
  'gpt-4': {
    name: 'GPT-4',
    description: '标准 GPT-4 模型，最高质量输出',
    maxTokens: 8192,
    costPer1kTokens: { input: 0.03, output: 0.06 }
  },
  
  // GPT-3.5 系列 - 平衡性能和成本
  'gpt-3.5-turbo': {
    name: 'GPT-3.5 Turbo',
    description: '快速且经济的模型，适合大多数任务',
    maxTokens: 16385,
    costPer1kTokens: { input: 0.001, output: 0.002 }
  }
} as const;

// 默认模型：可通过环境变量 OPENAI_DEFAULT_MODEL 覆盖
export const DEFAULT_MODEL = process.env.OPENAI_DEFAULT_MODEL || 'gpt-4o';

// 创建聊天完成
export async function createChatCompletion(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  options: {
    // 允许传入任意模型字符串（例如来自其他提供商），由后端实际兼容性决定
    model?: string;
    temperature?: number;
    maxTokens?: number;
    stream?: boolean;
  } = {}
) {
  const {
    model = DEFAULT_MODEL,
    temperature = 0.7,
    maxTokens = 4000,
    stream = false
  } = options;

  try {
    const response = await openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream,
    });

    return response;
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw error;
  }
}

// 获取可用模型列表
export async function listAvailableModels() {
  try {
    const models = await openai.models.list();
    return models.data.filter(model => 
      model.id.startsWith('gpt-') && 
      !model.id.includes('instruct')
    );
  } catch (error) {
    console.error('Error fetching models:', error);
    return [];
  }
}

// 估算 token 成本
export function estimateCost(
  inputTokens: number,
  outputTokens: number,
  model: keyof typeof GPT_MODELS = DEFAULT_MODEL
) {
  const modelInfo = GPT_MODELS[model];
  const inputCost = (inputTokens / 1000) * modelInfo.costPer1kTokens.input;
  const outputCost = (outputTokens / 1000) * modelInfo.costPer1kTokens.output;
  
  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
    model: modelInfo.name
  };
}
