import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './api';

export interface Profile {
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
}

export interface ProfileInput {
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  address?: string;
  aadhaar?: string;
}

// Hook to fetch user profile
export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data, error } = await api.getProfile();
      if (error) throw new Error(error);
      return data;
    },
    retry: 1,
  });
}

// Hook to create profile
export function useCreateProfile() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (profileData: ProfileInput) => {
      const { data, error } = await api.createProfile(profileData);
      if (error) throw new Error(error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

// Hook to update profile
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (profileData: Partial<ProfileInput>) => {
      const { data, error } = await api.updateProfile(profileData);
      if (error) throw new Error(error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

// Hook to encrypt Aadhaar
export function useEncryptAadhaar() {
  return useMutation({
    mutationFn: async (aadhaar: string) => {
      const { data, error } = await api.encryptAadhaar(aadhaar);
      if (error) throw new Error(error);
      return data?.encrypted;
    },
  });
}

// Hook to decrypt Aadhaar
export function useDecryptAadhaar() {
  return useMutation({
    mutationFn: async (encrypted: string) => {
      const { data, error } = await api.decryptAadhaar(encrypted);
      if (error) throw new Error(error);
      return data?.aadhaar;
    },
  });
}
