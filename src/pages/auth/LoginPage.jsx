import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { Lock, Mail, ArrowRight, Eye, EyeOff, ShieldCheck, Check } from 'lucide-react';
import authService from '../../services/authService';
import Logo from '../../components/common/Logo';

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [autoFilled, setAutoFilled] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to authenticate. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@24finance.com');
    setPassword('Admin@123');
    setError('');
    setAutoFilled(true);
    setTimeout(() => setAutoFilled(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 relative">
      {/* Subtle light background radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-60 pointer-events-none" />
      <div className="absolute top-1/4 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

      {/* Centered Login Card */}
      <div className="w-full max-w-md relative z-10">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <Logo size="lg" showText={false} className="justify-center mb-3" />
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-2">
            <span>Loan</span>
            <span className="text-blue-600 font-bold">Admin</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Secure central management & lending operations hub
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/50 p-6 sm:p-8">
          
          {/* Nano Demo Credentials Pill */}
          <div className="mb-5 p-3 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck size={16} className="text-blue-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-blue-950 truncate">Default Admin Credentials</p>
                <p className="text-[11px] text-blue-700 font-mono truncate">
                  admin@24finance.com • Admin@123
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 flex-shrink-0 ${
                autoFilled
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  : 'bg-white hover:bg-blue-50 text-blue-700 border-blue-200 shadow-2xs'
              }`}
            >
              {autoFilled ? (
                <>
                  <Check size={12} /> Filled
                </>
              ) : (
                'Auto Fill'
              )}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <Alert severity="error" className="mb-4 rounded-xl text-xs font-medium">
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Admin Email Address
              </label>
              <TextField
                fullWidth
                size="small"
                placeholder="admin@24finance.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Mail size={16} className="text-slate-400" />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '10px',
                    fontSize: '0.875rem',
                    backgroundColor: '#f8fafc',
                    '&:hover': {
                      backgroundColor: '#ffffff',
                    },
                    '&.Mui-focused': {
                      backgroundColor: '#ffffff',
                    },
                  },
                }}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <TextField
                fullWidth
                size="small"
                placeholder="••••••••"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock size={16} className="text-slate-400" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          tabIndex={-1}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '10px',
                    fontSize: '0.875rem',
                    backgroundColor: '#f8fafc',
                    '&:hover': {
                      backgroundColor: '#ffffff',
                    },
                    '&.Mui-focused': {
                      backgroundColor: '#ffffff',
                    },
                  },
                }}
              />
            </div>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{
                py: 1.2,
                mt: 1,
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.9375rem',
                textTransform: 'none',
                backgroundColor: '#2563eb',
                '&:hover': {
                  backgroundColor: '#1d4ed8',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <span className="flex items-center justify-center gap-1.5">
                  Sign In to Admin Portal <ArrowRight size={16} />
                </span>
              )}
            </Button>
          </form>

          {/* Footer Note */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400">
              Restricted Area. Authorized administrative personnel only.
            </p>
          </div>
        </div>

        {/* Sub-footer */}
        <p className="mt-4 text-center text-xs text-slate-400">
          © 2026 24Finance Loan Technologies Private Limited
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
