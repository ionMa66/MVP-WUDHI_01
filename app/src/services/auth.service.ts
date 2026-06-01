import { supabase } from '@/lib/supabase';

export interface AuthResponse {
  user: any;
  profile?: any;
  error: Error | null;
}

export interface SignUpData {
  email: string;
  password: string;
  username: string;
  role: 'customer' | 'seller' | 'admin';
}

/**
 * Create new user account and profile
 */
export async function signUp(
  email: string,
  password: string,
  username: string,
  role: 'customer' | 'seller' | 'admin'
): Promise<AuthResponse> {
  try {
    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          role,
        },
      },
    });

    if (authError) {
      return { user: null, error: authError };
    }

    if (!authData.user) {
      return { user: null, error: new Error('User creation returned no user') };
    }

    // Create profile record
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        email,
        role: role || 'buyer',
      })
      .select()
      .single();

    if (profileError) {
      console.error('Error creating profile:', profileError);
      return { user: authData.user, profile: null, error: profileError };
    }

    return {
      user: authData.user,
      profile: profileData,
      error: null,
    };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Sign up failed');
    console.error('Sign up error:', error);
    return { user: null, error };
  }
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      return { user: null, error: authError };
    }

    if (!authData.user) {
      return { user: null, error: new Error('Sign in returned no user') };
    }

    // Fetch profile
    let { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .maybeSingle();

    // If profile doesn't exist, create it
    if (profileError && profileError.code === 'PGRST116') {
      console.warn('Profile not found, creating one...');
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email: authData.user.email,
          role: 'seller',
        })
        .select()
        .single();

      if (createError) {
        console.error('Error creating profile on login:', createError);
        profile = null;
      } else {
        profile = newProfile;
      }
    } else if (profileError) {
      console.error('Error fetching profile:', profileError);
    }

    return {
      user: authData.user,
      profile: profile || null,
      error: null,
    };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Sign in failed');
    console.error('Sign in error:', error);
    return { user: null, error };
  }
}

/**
 * Sign out current user
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { error };
    }
    return { error: null };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Sign out failed');
    console.error('Sign out error:', error);
    return { error };
  }
}

/**
 * Get current user session and profile
 */
export async function getCurrentUser(): Promise<AuthResponse> {
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      return { user: null, error: sessionError };
    }

    if (!sessionData.session?.user) {
      return { user: null, error: null };
    }

    // Fetch profile
    let { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', sessionData.session.user.id)
      .maybeSingle();

    // If profile doesn't exist, create it
    if (profileError && profileError.code === 'PGRST116') {
      console.warn('Profile not found for current user, creating one...');
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          id: sessionData.session.user.id,
          email: sessionData.session.user.email,
          role: 'seller',
        })
        .select()
        .single();

      if (createError) {
        console.error('Error creating profile on session check:', createError);
        profile = null;
      } else {
        profile = newProfile;
      }
    } else if (profileError) {
      console.error('Error fetching profile:', profileError);
    }

    return {
      user: sessionData.session.user,
      profile: profile || null,
      error: null,
    };
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Failed to get current user');
    console.error('Get current user error:', error);
    return { user: null, error };
  }
}

/**
 * Subscribe to auth state changes
 * Calls callback whenever auth state changes
 */
export function onAuthStateChange(callback: (user: any | null, profile: any | null) => void) {
  const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
    if (session?.user) {
      // Fetch profile when user changes
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (profileError) {
        console.warn('Profile fetch error:', profileError);
        // Still call callback but with null profile
      }

      callback(session.user, profile || null);
    } else {
      callback(null, null);
    }
  });

  // Return unsubscribe function
  return data?.subscription?.unsubscribe || (() => {});
}

// Named export: Service object for convenience
export const authService = {
  signUp,
  signIn,
  signOut,
  getCurrentUser,
  onAuthStateChange,
};