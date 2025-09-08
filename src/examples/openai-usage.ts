import { createChatCompletion, GPT_MODELS, listAvailableModels, estimateCost } from '@/lib/openai-config';

// 示例 1: 使用最新的 GPT-4o 模型
export async function exampleGPT4o() {
  try {
    const response = await createChatCompletion([
      {
        role: 'system',
        content: 'You are a helpful AI assistant specialized in coding and technical questions.'
      },
      {
        role: 'user',
        content: 'Explain the benefits of using TypeScript in a Next.js project.'
      }
    ], {
      model: 'gpt-4o', // 使用最新的 GPT-4o 模型
      temperature: 0.7,
      maxTokens: 1000
    });

    console.log('GPT-4o Response:', response.choices[0]?.message?.content);
    return response;
  } catch (error) {
    console.error('Error with GPT-4o:', error);
  }
}

// 示例 2: 使用 GPT-4 Turbo 进行代码生成
export async function exampleCodeGeneration() {
  try {
    const response = await createChatCompletion([
      {
        role: 'system',
        content: 'You are an expert React developer. Generate clean, modern React code.'
      },
      {
        role: 'user',
        content: 'Create a React component for an AI image generator with input field and generate button.'
      }
    ], {
      model: 'gpt-4-turbo', // 使用 GPT-4 Turbo
      temperature: 0.3, // 较低温度以获得更一致的代码
      maxTokens: 2000
    });

    console.log('Generated Code:', response.choices[0]?.message?.content);
    return response;
  } catch (error) {
    console.error('Error generating code:', error);
  }
}

// 示例 3: 流式响应（实时显示）
export async function exampleStreamingResponse() {
  try {
    const stream = await createChatCompletion([
      {
        role: 'user',
        content: 'Write a detailed explanation of how AI image generation works.'
      }
    ], {
      model: 'gpt-4o',
      stream: true,
      maxTokens: 1500
    });

    // 处理流式响应
    if (stream && typeof stream === 'object' && 'data' in stream) {
      // 这里需要根据实际的流式响应格式来处理
      console.log('Streaming response started...');
    }

    return stream;
  } catch (error) {
    console.error('Error with streaming:', error);
  }
}

// 示例 4: 获取可用模型列表
export async function exampleListModels() {
  try {
    const models = await listAvailableModels();
    console.log('Available GPT Models:');
    models.forEach(model => {
      console.log(`- ${model.id} (Created: ${new Date(model.created * 1000).toLocaleDateString()})`);
    });
    return models;
  } catch (error) {
    console.error('Error listing models:', error);
  }
}

// 示例 5: 成本估算
export function exampleCostEstimation() {
  const inputTokens = 1000;
  const outputTokens = 500;
  
  // 比较不同模型的成本
  Object.keys(GPT_MODELS).forEach(modelKey => {
    const cost = estimateCost(inputTokens, outputTokens, modelKey as keyof typeof GPT_MODELS);
    console.log(`${cost.model}: $${cost.totalCost.toFixed(4)} (Input: $${cost.inputCost.toFixed(4)}, Output: $${cost.outputCost.toFixed(4)})`);
  });
}

// 示例 6: 多轮对话
export async function exampleMultiTurnConversation() {
  const conversation = [
    {
      role: 'system' as const,
      content: 'You are a helpful coding assistant.'
    },
    {
      role: 'user' as const,
      content: 'How do I create a REST API in Next.js?'
    }
  ];

  try {
    // 第一轮
    const response1 = await createChatCompletion(conversation, {
      model: 'gpt-4o',
      maxTokens: 800
    });

    const assistantResponse = response1.choices[0]?.message?.content;
    if (assistantResponse) {
      conversation.push({
        role: 'assistant',
        content: assistantResponse
      });

      // 第二轮
      conversation.push({
        role: 'user',
        content: 'Can you show me a specific example with TypeScript?'
      });

      const response2 = await createChatCompletion(conversation, {
        model: 'gpt-4o',
        maxTokens: 1000
      });

      console.log('Multi-turn conversation result:', response2.choices[0]?.message?.content);
      return response2;
    }
  } catch (error) {
    console.error('Error in multi-turn conversation:', error);
  }
}
