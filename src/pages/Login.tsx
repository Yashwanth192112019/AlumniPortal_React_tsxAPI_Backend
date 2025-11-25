import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, Container, Alert } from '@mui/material';
import { login } from '../api/auth.api';
import { tokenstore } from '../auth/tokenstore';
import type { UserLoginDto } from '../types/User';
import { jwtDecode } from 'jwt-decode';
import { useSnackbar } from '../components/SnackbarAlert';

export function Login() {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [formData, setFormData] = useState<UserLoginDto>({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await login(formData);
      tokenstore.set(response.token);
      
      const decoded: any = jwtDecode(response.token);
      const role = decoded.role || decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      
      tokenstore.setrole(role);
      
      const successMessage = response.message || 'Login successful! Welcome back.';
      showSnackbar(successMessage, 'success');

      if (role === 'Admin') {
        navigate('/dashboard');
      } else if (role === 'Faculty') {
        navigate('/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.log('Login error:', err.response?.data);
      const errorMessage = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(errorMessage);
      showSnackbar(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };



  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(33,150,243,0.1) 0%, transparent 70%)',
          top: '-250px',
          right: '-250px',
          borderRadius: '50%'
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(118,75,162,0.1) 0%, transparent 70%)',
          bottom: '-200px',
          left: '-200px',
          borderRadius: '50%'
        }
      }}
    >
      <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', py: 4, position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, width: '100%', alignItems: 'center' }}>
          <Box sx={{ color: 'white', display: { xs: 'none', md: 'block' } }}>
            <Typography variant="h2" fontWeight="bold" gutterBottom sx={{ background: 'linear-gradient(45deg, #2196F3, #21CBF3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Welcome Back!
            </Typography>
            <Typography variant="h5" sx={{ mb: 3, opacity: 0.9 }}>
              Connect with your alumni network
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, opacity: 0.8 }}>
              ✨ Stay connected with fellow alumni
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, opacity: 0.8 }}>
              🎓 Discover upcoming events and opportunities
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, opacity: 0.8 }}>
              💼 Network with professionals in your field
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.8 }}>
              📰 Stay updated with the latest news
            </Typography>
          </Box>

          <Card
            sx={{
              p: 5,
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              borderRadius: 3,
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <Typography variant="h4" align="center" fontWeight="bold" gutterBottom>
              Alumni Portal
            </Typography>
            <Typography variant="body1" align="center" color="textSecondary" gutterBottom sx={{ mb: 4 }}>
              Sign in to continue your journey
            </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="div">
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              sx={{ mb: 3 }}
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              sx={{ mb: 4 }}
            />
            <Button
              type="button"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              onClick={handleSubmit}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                py: 1.8,
                mb: 3,
                fontSize: '1.1rem',
                fontWeight: 'bold',
                boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  boxShadow: '0 6px 20px rgba(102,126,234,0.6)'
                }
              }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>

            <Typography variant="body2" align="center" color="textSecondary">
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#667eea', textDecoration: 'none', fontWeight: 'bold' }}>
                Create one now
              </Link>
            </Typography>
          </Box>
          </Card>
        </Box>
      </Container>
    </Box>
  );
}