const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

interface RequestOptions extends RequestInit {
  headers?: HeadersInit;
}

class ApiService {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getAuthToken();

    // Log para requisições de saveAnswers
    if (endpoint.includes('/assessments/') && endpoint.includes('/answers') && options.method === 'PUT') {
      console.log('\n');
      console.log('🟡 [API Service] ============================================');
      console.log('🟡 [API Service] 📡 FAZENDO REQUISIÇÃO HTTP');
      console.log('🟡 [API Service] ============================================');
      console.log('🟡 [API Service] Method:', options.method);
      console.log('🟡 [API Service] URL completa:', url);
      console.log('🟡 [API Service] Endpoint:', endpoint);
      console.log('🟡 [API Service] Base URL:', this.baseURL);
      console.log('🟡 [API Service] Has token:', !!token);
      console.log('🟡 [API Service] Token length:', token?.length || 0);
      console.log('🟡 [API Service] Body:', options.body);
      console.log('');
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      if (endpoint.includes('/assessments/') && endpoint.includes('/answers') && options.method === 'PUT') {
        console.log('🟡 [API Service] ⏳ Chamando fetch...');
        console.log('🟡 [API Service] Config:', {
          method: config.method,
          headers: Object.keys(config.headers as HeadersInit),
          hasBody: !!config.body,
          bodyLength: config.body ? String(config.body).length : 0,
        });
      }

      const startTime = Date.now();
      const response = await fetch(url, config);
      const duration = Date.now() - startTime;

      if (endpoint.includes('/assessments/') && endpoint.includes('/answers') && options.method === 'PUT') {
        console.log(`🟡 [API Service] ⏱️  Resposta recebida em ${duration}ms`);
        console.log('🟡 [API Service] Status:', response.status);
        console.log('🟡 [API Service] Status Text:', response.statusText);
        console.log('🟡 [API Service] OK:', response.ok);
      }

      const data = await response.json();

      if (endpoint.includes('/assessments/') && endpoint.includes('/answers') && options.method === 'PUT') {
        console.log('🟡 [API Service] Response data:', data);
      }

      if (!response.ok) {
        if (endpoint.includes('/assessments/') && endpoint.includes('/answers') && options.method === 'PUT') {
          console.error('🔴 [API Service] ❌ Resposta não OK!');
          console.error('🔴 [API Service] Status:', response.status);
          console.error('🔴 [API Service] Data:', data);
        }
        // Handle 404 specifically
        if (response.status === 404) {
          throw new Error(data.error || 'Rota não encontrada');
        }
        throw new Error(data.error || data.message || `HTTP error! status: ${response.status}`);
      }

      if (endpoint.includes('/assessments/') && endpoint.includes('/answers') && options.method === 'PUT') {
        console.log('🟡 [API Service] ✅ Requisição bem-sucedida!');
        console.log('🟡 [API Service] ============================================');
        console.log('');
      }

      return data;
    } catch (error) {
      if (endpoint.includes('/assessments/') && endpoint.includes('/answers') && options.method === 'PUT') {
        console.error('🔴 [API Service] ❌ ERRO na requisição!');
        console.error('🔴 [API Service] Error:', error);
        if (error instanceof Error) {
          console.error('🔴 [API Service] Error message:', error.message);
          console.error('🔴 [API Service] Error stack:', error.stack);
        }
        console.error('🔴 [API Service] ============================================');
        console.error('');
      }
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Erro desconhecido ao fazer requisição');
    }
  }

  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiService(API_BASE_URL);

// Auth API endpoints
export const authApi = {
  register: async (data: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role_id: number;
  }) => {
    const response = await api.post<{
      message: string;
      token: string;
      user: {
        id: number;
        email: string;
        name: string;
        role?: {
          id: number;
          name: string;
          slug: string;
        };
      };
    }>('/auth/register', data);
    
    // Store token
    if (response.token) {
      localStorage.setItem('auth_token', response.token);
    }
    
    return response;
  },

  login: async (email: string, password: string) => {
    const response = await api.post<{
      message: string;
      token: string;
      user: {
        id: number;
        email: string;
        name: string;
        phone?: string;
        avatar?: string;
        role?: {
          id: number;
          name: string;
          slug: string;
        };
      };
    }>('/auth/login', { email, password });
    
    // Store token
    if (response.token) {
      localStorage.setItem('auth_token', response.token);
    }
    
    return response;
  },

  me: async () => {
    return api.get<{
      user: {
        id: number;
        email: string;
        name: string;
        phone?: string;
        avatar?: string;
        role?: {
          id: number;
          name: string;
          slug: string;
        };
        is_active: boolean;
        is_verified: boolean;
        created_at: string;
      };
    }>('/auth/me');
  },

  logout: () => {
    localStorage.removeItem('auth_token');
  },
};

// Assessment API endpoints
export const assessmentApi = {
  // Get all assessment types
  getTypes: async () => {
    return api.get<{ success: boolean; data: any[] }>('/assessments/types');
  },

  // Get assessment type by slug
  getTypeBySlug: async (slug: string) => {
    return api.get<{ success: boolean; data: any }>(`/assessments/types/${slug}`);
  },

  // Create a new assessment (authenticated)
  create: async (data: {
    assessment_type_slug: string;
    child_id?: number;
    user_data?: {
      name: string;
      age: string;
    };
  }) => {
    return api.post<{ success: boolean; data: any }>('/assessments', data);
  },

  // Create a public assessment (without authentication)
  createPublic: async (data: {
    assessment_type_slug: string;
    child_id?: number;
    user_data?: {
      name: string;
      age: string;
    };
  }) => {
    return api.post<{ success: boolean; data: any }>('/assessments/public', data);
  },

  // Get user's assessments
  getUserAssessments: async (childId?: number) => {
    const url = childId ? `/assessments?child_id=${childId}` : '/assessments';
    return api.get<{ success: boolean; data: any[] }>(url);
  },

  // Get assessment by ID (authenticated)
  getById: async (id: number) => {
    return api.get<{ success: boolean; data: any }>(`/assessments/${id}`);
  },

  // Get assessment by ID (public - no authentication)
  getByIdPublic: async (id: number) => {
    return api.get<{ success: boolean; data: any }>(`/assessments/${id}/public`);
  },

  // Get assessment by code (public endpoint for consultation)
  getByCode: async (code: string) => {
    return api.get<{ success: boolean; data: any }>(`/assessments/consultar/${code}`);
  },

  // Link assessment to current user by access code
  linkByCode: async (code: string) => {
    return api.post<{ success: boolean; message?: string; data?: any; error?: string }>('/assessments/link', { code });
  },

  // Get assessment recommendation from AI assistant
  getAssessmentRecommendation: async (answers: Record<string, string>) => {
    return api.post<{ 
      success: boolean; 
      data?: {
        recommendedTest: string;
        testName: string;
        explanation: string;
        confidence: string;
      };
      error?: string;
    }>('/assessments/assistant/recommend', { answers });
  },

  // Save assessment answers (authenticated)
  saveAnswers: async (id: number, data: {
    answers: Array<{
      question_id: number;
      question_text?: string;
      answer_value: number;
      category?: string;
    }>;
    time_spent_seconds: number;
    score?: number;
    total_score?: number;
    percentage?: number;
    risk_level?: 'low' | 'moderate' | 'elevated' | 'high';
  }) => {
    console.log('🟢 [API] saveAnswers chamado');
    console.log('🟢 [API] ID:', id);
    console.log('🟢 [API] Data:', {
      answersCount: data.answers?.length || 0,
      timeSpent: data.time_spent_seconds,
      score: data.score,
      percentage: data.percentage,
      riskLevel: data.risk_level,
    });
    console.log('🟢 [API] URL:', `/assessments/${id}/answers`);
    console.log('🟢 [API] Fazendo requisição PUT...');
    
    try {
      const response = await api.put<{ success: boolean; data: any }>(`/assessments/${id}/answers`, data);
      console.log('🟢 [API] ✅ Resposta recebida:', response);
      return response;
    } catch (error: any) {
      console.error('🔴 [API] ❌ Erro na requisição:', error);
      console.error('🔴 [API] Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        url: error?.config?.url,
        method: error?.config?.method,
      });
      throw error;
    }
  },

  // Save assessment answers (public - no authentication)
  saveAnswersPublic: async (id: number, data: {
    answers: Array<{
      question_id: number;
      question_text?: string;
      answer_value: number;
      category?: string;
    }>;
    time_spent_seconds: number;
    score?: number;
    total_score?: number;
    percentage?: number;
    risk_level?: 'low' | 'moderate' | 'elevated' | 'high';
  }) => {
    console.log('🟢 [API] saveAnswersPublic chamado');
    console.log('🟢 [API] ID:', id);
    console.log('🟢 [API] Data:', {
      answersCount: data.answers?.length || 0,
      timeSpent: data.time_spent_seconds,
      score: data.score,
      percentage: data.percentage,
      riskLevel: data.risk_level,
    });
    console.log('🟢 [API] URL:', `/assessments/${id}/answers/public`);
    console.log('🟢 [API] Fazendo requisição PUT...');
    
    try {
      const response = await api.put<{ success: boolean; data: any }>(`/assessments/${id}/answers/public`, data);
      console.log('🟢 [API] ✅ Resposta recebida:', response);
      return response;
    } catch (error: any) {
      console.error('🔴 [API] ❌ Erro na requisição:', error);
      console.error('🔴 [API] Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        url: error?.config?.url,
        method: error?.config?.method,
      });
      throw error;
    }
  },

  // Create payment preference
  createPayment: async (id: number) => {
    return api.post<{ 
      success: boolean; 
      data: {
        id: string;
        status: string;
        statusDetail: string;
        initPoint?: string;
        sandboxInitPoint?: string;
      };
    }>(`/assessments/${id}/payment`);
  },

  // Create PIX payment (authenticated)
  createPixPayment: async (id: number, payerCpf?: string) => {
    return api.post<{ 
      success: boolean; 
      data: {
        id: string;
        status: string;
        statusDetail: string;
        qrCode: string;
        qrCodeBase64: string;
        ticketUrl?: string;
        transactionAmount: number;
        dateCreated: string;
        dateOfExpiration?: string;
      };
    }>(`/assessments/${id}/payment/pix`, { payerCpf });
  },

  // Create PIX payment (public - no authentication)
  createPixPaymentPublic: async (id: number, data: { payerEmail: string; payerName?: string; payerCpf?: string; amount?: number }) => {
    return api.post<{ 
      success: boolean; 
      data: {
        id: string;
        status: string;
        statusDetail: string;
        qrCode: string;
        qrCodeBase64: string;
        ticketUrl?: string;
        transactionAmount: number;
        dateCreated: string;
        dateOfExpiration?: string;
      };
    }>(`/assessments/${id}/payment/pix/public`, data);
  },

  // Mark assessment as paid
  markAsPaid: async (id: number) => {
    return api.post<{ success: boolean; message: string }>(`/assessments/${id}/mark-paid`);
  },

  // Check payment status (authenticated)
  checkPayment: async (id: number) => {
    return api.get<{ 
      success: boolean; 
      data: {
        is_paid: boolean;
        payment_status: string;
        payment_authorized: boolean;
        assessment?: any;
      };
    }>(`/assessments/${id}/payment/check`);
  },

  // Check payment status (public - no authentication)
  checkPaymentPublic: async (id: number) => {
    return api.get<{ 
      success: boolean; 
      data: {
        is_paid: boolean;
        payment_status: string;
        payment_authorized: boolean;
        assessment?: any;
      };
    }>(`/assessments/${id}/payment/check/public`);
  },
  generateAIReport: async (id: number) => {
    return api.post<{
      success: boolean;
      data: {
        report: string;
        cached: boolean;
      };
    }>(`/assessments/${id}/ai-report`);
  },
  getAIReport: async (id: number) => {
    return api.get<{
      success: boolean;
      data: {
        report: string;
      };
    }>(`/assessments/${id}/ai-report`);
  },
};

// System Settings API endpoints (Admin only)
export const settingsApi = {
  // Get all settings
  getAll: async () => {
    return api.get<{
      success: boolean;
      data: {
        settings: any[];
        grouped: Record<string, any[]>;
      };
    }>('/settings');
  },

  // Get settings by category
  getByCategory: async (category: string) => {
    return api.get<{
      success: boolean;
      data: any[];
    }>(`/settings/category/${category}`);
  },

  // Get single setting
  getByKey: async (key: string) => {
    return api.get<{
      success: boolean;
      data: any;
    }>(`/settings/${key}`);
  },

  // Update single setting
  update: async (key: string, value: string | number | boolean) => {
    return api.put<{
      success: boolean;
      data: any;
      message: string;
    }>(`/settings/${key}`, { value });
  },

  // Update multiple settings
  updateMultiple: async (settings: Array<{ key: string; value: string | number | boolean }>) => {
    return api.put<{
      success: boolean;
      data: any[];
      message: string;
    }>('/settings', { settings });
  },

  // Test SMTP connection
  testSMTP: async (config: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    password: string;
    from_email: string;
  }) => {
    return api.post<{
      success: boolean;
      message: string;
    }>('/settings/test/smtp', config);
  },

  // Test OpenAI connection
  testOpenAI: async (api_key: string) => {
    return api.post<{
      success: boolean;
      message: string;
      data?: any;
    }>('/settings/test/openai', { api_key });
  },
};

// Payment API endpoints
export const paymentApi = {
  // Verify payment status
  verify: async (paymentId: string, assessmentId: number) => {
    return api.get<{ 
      success: boolean; 
      data: {
        payment_status: string;
        assessment_paid: boolean;
      };
    }>(`/payments/verify?payment_id=${paymentId}&assessment_id=${assessmentId}`);
  },
  // Get all payments (admin only)
  getAll: async () => {
    return api.get<{ success: boolean; data: any[] }>('/payments');
  },
};

// Dashboard API endpoints
export const dashboardApi = {
  // Get responsible dashboard data
  getResponsibleDashboard: async () => {
    return api.get<{ success: boolean; data: any }>('/dashboard/responsible');
  },

  // Get professional dashboard data
  getProfessionalDashboard: async () => {
    return api.get<{ success: boolean; data: any }>('/dashboard/professional');
  },

  // Get school dashboard data
  getSchoolDashboard: async () => {
    return api.get<{ success: boolean; data: any }>('/dashboard/school');
  },

  // Get professional sales and commissions data
  getProfessionalSales: async () => {
    return api.get<{ success: boolean; data: any }>('/dashboard/professional/sales');
  },

  // Register as affiliate
  registerAsAffiliate: async () => {
    return api.post<{ success: boolean; message?: string; data?: any; error?: string }>('/dashboard/affiliate/register', {});
  },

  // Get admin dashboard data
  getAdminDashboard: async () => {
    return api.get<{ success: boolean; data: any }>('/dashboard/admin');
  },
};

// Children API endpoints
export const childrenApi = {
  // Get all children for the authenticated user
  getAll: async () => {
    return api.get<{ success: boolean; data: any[] }>('/children');
  },

  // Get patients for professionals
  getPatients: async () => {
    return api.get<{ success: boolean; data: any[] }>('/children/patients');
  },

  // Get a specific child by ID (works for both parents and professionals)
  getById: async (id: number) => {
    return api.get<{ success: boolean; data: any }>(`/children/${id}`);
  },

  // Create a new child
  create: async (data: {
    name: string;
    birth_date: string;
    gender: 'male' | 'female' | 'other';
  }) => {
    return api.post<{ success: boolean; data: any }>('/children', data);
  },

  // Update a child
  update: async (id: number, data: {
    name?: string;
    birth_date?: string;
    gender?: 'male' | 'female' | 'other';
  }) => {
    return api.put<{ success: boolean; data: any }>(`/children/${id}`, data);
  },

  // Delete a child (soft delete)
  delete: async (id: number) => {
    return api.delete<{ success: boolean; message: string }>(`/children/${id}`);
  },
};

// Support API endpoints
export const supportApi = {
  // Send contact message (public - for website)
  sendPublicContact: async (data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    return api.post<{ success: boolean; message: string }>('/support/public/contact', data);
  },
  // Send contact message (authenticated users)
  sendContact: async (data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    return api.post<{ success: boolean; message: string }>('/support/contact', data);
  },
};

// Users API endpoints
export const usersApi = {
  // Get all users (admin only)
  getAll: async () => {
    return api.get<{ success: boolean; data: any[] }>('/users');
  },

  // Get current user profile
  getProfile: async () => {
    return api.get<{ success: boolean; data: any }>('/users/profile');
  },

  // Update current user profile
  updateProfile: async (data: {
    name?: string;
    email?: string;
    phone?: string;
    cep?: string;
    street?: string;
    addressNumber?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    country?: string;
  }) => {
    return api.put<{ success: boolean; message?: string; error?: string }>('/users/profile', data);
  },
};

// Assessment Types API endpoints (Plans)
export const assessmentTypesApi = {
  // Get all assessment types (admin only)
  getAll: async () => {
    return api.get<{ success: boolean; data: any[] }>('/assessment-types');
  },
  // Get assessment type by ID
  getById: async (id: number) => {
    return api.get<{ success: boolean; data: any }>(`/assessment-types/${id}`);
  },
  // Create assessment type
  create: async (data: any) => {
    return api.post<{ success: boolean; data: any; message: string }>('/assessment-types', data);
  },
  // Update assessment type
  update: async (id: number, data: any) => {
    return api.put<{ success: boolean; message: string }>(`/assessment-types/${id}`, data);
  },
  // Delete assessment type (soft delete)
  delete: async (id: number) => {
    return api.delete<{ success: boolean; message: string }>(`/assessment-types/${id}`);
  },
};
