import { api } from '@api/client';

export const AuthService = {
  OTP_EXPIRY_TIME: 60, 

  async discoverUser(mobile) {
    const response = await api.get(`/discover?mobile=${mobile}`);
    localStorage.setItem('temp_dj_mobile', mobile);
    localStorage.setItem('temp_dj_otp', "123456"); // For auto-fill
    
    alert(`[JOSH DEV MODE]\nAuto-filling: 123456`);
    return response.data; 
  },

  async resendOtp(mobile) {
    return await this.discoverUser(mobile);
  },

  async verifyOtp(otp) {
    const mobile = this.getStoredMobile();
    try {
      const response = await api.post('/verify-otp', { mobile, otp });
      const { token, is_new_user } = response.data;
      localStorage.setItem('dj_token', token);
      return { token, is_new_user };
    } catch (error) {
      throw error; 
    }
  },

  getStoredMobile() {
    return localStorage.getItem('temp_dj_mobile');
  },

  logout() {
    localStorage.clear();
    window.location.href = '/login';
  },

  isAuthenticated() {
    return !!localStorage.getItem('dj_token');
  }
};