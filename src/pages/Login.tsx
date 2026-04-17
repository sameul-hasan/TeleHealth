import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { loginWithGoogle, loading } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<'patient' | 'doctor' | 'admin'>('patient');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginWithGoogle(selectedRole);
      if (selectedRole === 'patient') navigate('/patient');
      if (selectedRole === 'doctor') navigate('/doctor');
      if (selectedRole === 'admin') navigate('/admin');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 lg:p-12 relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-surface-container-low -z-20"></div>
      <div className="absolute top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-primary-container opacity-10 blur-3xl -z-10 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[30vw] h-[30vw] rounded-full bg-secondary-container opacity-10 blur-3xl -z-10 pointer-events-none"></div>
      
      <main className="w-full max-w-[1200px] flex flex-col lg:flex-row bg-surface-container-lowest rounded-xl shadow-[0_32px_64px_-12px_rgba(26,28,29,0.08)] overflow-hidden">
        {/* Branding Side */}
        <div className="hidden lg:flex w-1/2 bg-surface-container-low relative flex-col justify-between p-12 min-h-[600px]">
          <div className="absolute inset-0 z-0">
            <img alt="Clinic interior" className="w-full h-full object-cover opacity-60 mix-blend-overlay" src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2053&auto=format&fit=crop" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent"></div>
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <span className="text-2xl font-bold text-primary font-headline">TeleHealth</span>
            </div>
            <h1 className="font-headline text-5xl text-primary leading-tight font-bold mb-4">Clinical<br/>Excellence.</h1>
            <p className="font-body text-lg text-on-surface-variant max-w-md">Access your personalized care portal. Secure, private, and designed for your wellbeing.</p>
          </div>
          <div className="relative z-10 flex items-center gap-4 text-sm text-on-surface-variant font-label">
            <span className="material-symbols-outlined text-secondary">verified_user</span>
            <span>HIPAA Compliant & End-to-End Encrypted</span>
          </div>
        </div>

        {/* Login Form Side */}
        <div className="w-full lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-center relative">
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <span className="text-2xl font-bold text-primary font-headline">TeleHealth</span>
          </div>
          <div className="mb-10">
            <h2 className="font-headline text-3xl font-bold text-on-surface mb-2">Welcome back</h2>
            <p className="font-body text-on-surface-variant">Please sign in to access your dashboard.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="mb-8">
              <label className="block text-xs font-label text-on-surface mb-3 uppercase tracking-wider">Select Role</label>
              <div className="grid grid-cols-3 gap-3">
                {(['patient', 'doctor', 'admin'] as const).map(role => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`flex flex-col items-center justify-center p-4 rounded-lg relative transition-all ${selectedRole === role ? 'bg-surface-container-lowest border-2 border-primary shadow-sm' : 'bg-surface-container-low border border-transparent hover:bg-surface-container'}`}
                  >
                    <span className={`material-symbols-outlined mb-2 ${selectedRole === role ? 'text-primary' : 'text-on-surface-variant'}`} style={selectedRole === role ? {fontVariationSettings: "'FILL' 1"} : {}}>
                      {role === 'patient' ? 'person' : role === 'doctor' ? 'stethoscope' : 'admin_panel_settings'}
                    </span>
                    <span className={`font-body text-sm ${selectedRole === role ? 'font-bold text-primary' : 'font-medium text-on-surface'}`}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </span>
                    {selectedRole === role && (
                      <div className="absolute -top-2 -right-2 bg-secondary text-on-secondary rounded-full w-5 h-5 flex items-center justify-center border-2 border-surface-container-lowest">
                        <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <button
                disabled={loading}
                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-md shadow-sm text-base font-bold font-body text-on-primary bg-primary hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors disabled:opacity-50"
                type="submit"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5 mr-3 bg-white rounded-full" />
                Sign in with Google
              </button>
            </div>
            
            <div className="mt-10 text-center">
              <p className="font-body text-sm text-on-surface-variant">
                We use Google Authentication to keep your data secure. By continuing, you agree to our terms of service.
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Login;
