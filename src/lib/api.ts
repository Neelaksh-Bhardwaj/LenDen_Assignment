// API client for backend communication
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.token = localStorage.getItem('token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return { error: data.error || 'Request failed' };
      }

      return { data };
    } catch (error) {
      console.error('API request failed:', error);
      return { error: error instanceof Error ? error.message : 'Network error' };
    }
  }

  // Auth endpoints
  async register(email: string, password: string, fullName: string) {
    return this.request<{ token: string; userId: number; email: string; fullName: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ email, password, fullName }),
      }
    );
  }

  async login(email: string, password: string) {
    return this.request<{ token: string; userId: number; email: string; fullName: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
  }

  async validateToken() {
    return this.request<{ valid: boolean; payload: any }>('/validate-token', {
      method: 'POST',
    });
  }

  // Encryption endpoints
  async encryptAadhaar(aadhaar: string) {
    return this.request<{ encrypted: string }>('/encrypt-aadhaar', {
      method: 'POST',
      body: JSON.stringify({ aadhaar }),
    });
  }

  async decryptAadhaar(encrypted: string) {
    return this.request<{ aadhaar: string }>('/decrypt-aadhaar', {
      method: 'POST',
      body: JSON.stringify({ encrypted }),
    });
  }

  // Profile endpoints
  async getProfile() {
    return this.request<{
      id: number;
      user_id: number;
      full_name: string;
      email: string;
      phone: string | null;
      date_of_birth: string | null;
      address: string | null;
      encrypted_aadhaar: string | null;
      created_at: string;
      updated_at: string;
    }>('/profile', {
      method: 'GET',
    });
  }

  async createProfile(profileData: {
    fullName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string;
    address?: string;
    aadhaar?: string;
  }) {
    return this.request('/profile', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
  }

  async updateProfile(profileData: {
    fullName?: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    address?: string;
    aadhaar?: string;
  }) {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }
}

export const api = new ApiClient(API_BASE_URL);
export default api;
