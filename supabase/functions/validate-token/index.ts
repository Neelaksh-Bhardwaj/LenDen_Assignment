import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * AI-generated Token Validation Utility Function
 * 
 * This edge function validates JWT tokens and returns user information.
 * It serves as a centralized token validation service for the application.
 * 
 * Features:
 * - Validates JWT token structure and expiration
 * - Verifies user existence in the auth system
 * - Returns user metadata and profile information
 * - Provides detailed error messages for debugging
 */

interface TokenValidationResult {
  valid: boolean;
  userId?: string;
  email?: string;
  expiresAt?: number;
  error?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    
    // Check if authorization header exists
    if (!authHeader) {
      console.log('Token validation failed: No authorization header');
      const result: TokenValidationResult = {
        valid: false,
        error: 'No authorization header provided'
      };
      return new Response(
        JSON.stringify(result),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate header format
    if (!authHeader.startsWith('Bearer ')) {
      console.log('Token validation failed: Invalid header format');
      const result: TokenValidationResult = {
        valid: false,
        error: 'Authorization header must start with Bearer'
      };
      return new Response(
        JSON.stringify(result),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    
    // Basic JWT structure validation (header.payload.signature)
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      console.log('Token validation failed: Invalid JWT structure');
      const result: TokenValidationResult = {
        valid: false,
        error: 'Invalid JWT token structure'
      };
      return new Response(
        JSON.stringify(result),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Decode payload to check expiration
    try {
      const payloadBase64 = tokenParts[1];
      const payloadJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
      const payload = JSON.parse(payloadJson);
      
      // Check if token is expired
      const currentTime = Math.floor(Date.now() / 1000);
      if (payload.exp && payload.exp < currentTime) {
        console.log('Token validation failed: Token expired');
        const result: TokenValidationResult = {
          valid: false,
          error: 'Token has expired',
          expiresAt: payload.exp
        };
        return new Response(
          JSON.stringify(result),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } catch (decodeError) {
      console.error('Failed to decode token payload:', decodeError);
    }

    // Create Supabase client with the user's token
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_PUBLISHABLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verify the token with Supabase Auth
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      console.log('Token validation failed: Invalid user', userError);
      const result: TokenValidationResult = {
        valid: false,
        error: userError?.message || 'Invalid or expired token'
      };
      return new Response(
        JSON.stringify(result),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Token validated successfully for user:', user.id);
    
    const result: TokenValidationResult = {
      valid: true,
      userId: user.id,
      email: user.email,
      expiresAt: user.identities?.[0]?.last_sign_in_at 
        ? Math.floor(new Date(user.identities[0].last_sign_in_at).getTime() / 1000) + 3600
        : undefined
    };

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in validate-token function:', error);
    const result: TokenValidationResult = {
      valid: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
    return new Response(
      JSON.stringify(result),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
