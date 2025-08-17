import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth/config';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/signin');
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                欢迎来到用户仪表板
              </h1>
              <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 max-w-md mx-auto">
                <div className="flex items-center space-x-4">
                  {session.user?.image && (
                    <img
                      className="h-12 w-12 rounded-full"
                      src={session.user.image}
                      alt="用户头像"
                    />
                  )}
                  <div className="text-left">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                      {session.user?.name || '用户'}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {session.user?.email}
                    </p>
                  </div>
                </div>
                <div className="mt-6">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    登录成功！您现在可以访问所有功能。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
