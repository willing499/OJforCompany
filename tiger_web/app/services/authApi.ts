// 认证相关的 API 服务

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface RegisterRequest {
  phone: string;
  password: string;
  // 可以根据需要添加其他字段，如姓名、邮箱等
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data?: {
    token: string;
    refreshToken?: string;
    user: {
      id: string;
      phone: string;
      name?: string;
      email?: string;
      currentStage?: number; // 求职进度阶段 0-4
    };
  };
}

export interface ApiError {
  success: false;
  message: string;
  code?: string;
}

/**
 * 用户登录
 */
export async function login(phone: string, password: string): Promise<AuthResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phone, password } as LoginRequest),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || '登录失败');
    }

    // 保存 token 到 localStorage
    if (data.data?.token) {
      localStorage.setItem('auth_token', data.data.token);
      if (data.data.refreshToken) {
        localStorage.setItem('refresh_token', data.data.refreshToken);
      }
    }

    return data;
  } catch (error) {
    console.error('登录错误:', error);
    throw error;
  }
}

/**
 * 用户注册
 */
export async function register(phone: string, password: string): Promise<AuthResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phone, password } as RegisterRequest),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || '注册失败');
    }

    // 保存 token 到 localStorage
    if (data.data?.token) {
      localStorage.setItem('auth_token', data.data.token);
      if (data.data.refreshToken) {
        localStorage.setItem('refresh_token', data.data.refreshToken);
      }
    }

    return data;
  } catch (error) {
    console.error('注册错误:', error);
    throw error;
  }
}

/**
 * 获取当前用户信息
 */
export async function getCurrentUser(): Promise<AuthResponse['data']> {
  try {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('未登录');
    }

    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        // token 过期，清除本地存储
        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
      }
      throw new Error(data.message || '获取用户信息失败');
    }

    return data.data;
  } catch (error) {
    console.error('获取用户信息错误:', error);
    throw error;
  }
}

/**
 * 退出登录
 */
export function logout(): void {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('refresh_token');
}

/**
 * 检查是否已登录
 */
export function isAuthenticated(): boolean {
  return !!localStorage.getItem('auth_token');
}

/**
 * 获取 token
 */
export function getToken(): string | null {
  return localStorage.getItem('auth_token');
}
