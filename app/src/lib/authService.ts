// Temporary shim: re-export from the actual service implementation
// This allows: import { authService } from '@/lib/authService'
export { authService, signUp, signIn, signOut, getCurrentUser, onAuthStateChange } from '@/services/auth.service';
