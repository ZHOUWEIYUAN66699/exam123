'use client';

import { useState } from 'react';
import EmailAuth from '@/components/auth/EmailAuth';

export default function TestEmailAuthPage() {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h1 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
          邮箱登录功能测试
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
          测试邮箱注册和登录功能
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <EmailAuth mode={authMode} onModeChange={setAuthMode} />
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            测试说明
          </h3>
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <p>• 密码要求：至少8位，包含字母和数字</p>
            <p>• 注册成功后会自动切换到登录模式</p>
            <p>• 登录成功后会跳转到 /dashboard 页面</p>
            <p>• 支持数据库存储和密码加密</p>
          </div>
        </div>
      </div>

      <div className="mt-4 text-center">
        <a 
          href="/auth/signin" 
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          ← 返回完整登录页面
        </a>
      </div>
    </div>
  );
}
