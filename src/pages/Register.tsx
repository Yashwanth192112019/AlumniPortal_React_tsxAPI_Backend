import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, Container, Alert, MenuItem, Avatar, IconButton, Chip } from '@mui/material';
import { PhotoCamera, CheckCircle } from '@mui/icons-material';
import { register } from '../api/auth.api';
import type { UserRegisterDto } from '../types/User';
import { useSnackbar } from '../components/SnackbarAlert';

export function Register() {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [formData, setFormData] = useState<UserRegisterDto>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    gender: '',
    dateOfBirth: undefined,
    roleId: 3,
    profilePhoto: undefined
  });
  const [preview, setPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<any>({});

  const validatePassword = (pwd: string) => {
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    const isLongEnough = pwd.length >= 8;
    return { hasUpper, hasLower, hasNumber, hasSpecial, isLongEnough, isValid: hasUpper && hasLower && hasNumber && hasSpecial && isLongEnough };
  };

  const validatePhone = (phone: string) => {
    if (!phone) return true;
    return /^[6-9][0-9]{9}$/.test(phone);
  };

  const passwordValidation = validatePassword(formData.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setValidationErrors({});

    if (!passwordValidation.isValid) {
      setError('Password does not meet requirements');
      setLoading(false);
      return;
    }

    if (formData.phoneNumber && !validatePhone(formData.phoneNumber)) {
      setError('Phone number must be a valid 10-digit Indian number starting with 6-9');
      setLoading(false);
      return;
    }

    console.log('Submitting registration:', {
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      roleId: formData.roleId,
      hasPhoto: !!formData.profilePhoto
    });

    try {
      await register(formData);
      showSnackbar('Registration successful! Please login.', 'success');
      navigate('/login');
    } catch (err: any) {
      console.error('Registration error:', err.response?.data);
      
      if (err.response?.data?.errors) {
        setValidationErrors(err.response.data.errors);
        const errorMessages = Object.entries(err.response.data.errors)
          .map(([field, messages]: [string, any]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('\n');
        setError(errorMessages);
      } else {
        const errorMsg = err.response?.data?.message || err.response?.data || 'Registration failed';
        setError(typeof errorMsg === 'object' ? JSON.stringify(errorMsg, null, 2) : errorMsg);
      }
      showSnackbar('Registration failed. Check form errors.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'roleId' ? parseInt(value) : value
    }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const errors = { ...validationErrors };

    if (name === 'firstName' && !value.trim()) {
      errors.FirstName = ['First name is required'];
    } else if (name === 'firstName' && value.trim().length < 2) {
      errors.FirstName = ['First name must be at least 2 characters'];
    } else if (name === 'firstName') {
      delete errors.FirstName;
    }

    if (name === 'lastName' && !value.trim()) {
      errors.LastName = ['Last name is required'];
    } else if (name === 'lastName' && value.trim().length < 2) {
      errors.LastName = ['Last name must be at least 2 characters'];
    } else if (name === 'lastName') {
      delete errors.LastName;
    }

    if (name === 'email' && !value.trim()) {
      errors.Email = ['Email is required'];
    } else if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors.Email = ['Invalid email format'];
    } else if (name === 'email') {
      delete errors.Email;
    }

    if (name === 'phoneNumber' && value && !validatePhone(value)) {
      errors.PhoneNumber = ['Phone number must be 10 digits starting with 6-9'];
    } else if (name === 'phoneNumber') {
      delete errors.PhoneNumber;
    }

    setValidationErrors(errors);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showSnackbar('Image must be less than 5MB', 'error');
        return;
      }
      setFormData(prev => ({ ...prev, profilePhoto: file }));
      setPreview(URL.createObjectURL(file));
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        position: 'relative',
        overflow: 'hidden',
        py: 4,
        '&::before': {
          content: '""',
          position: 'absolute',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(33,150,243,0.15) 0%, transparent 70%)',
          top: '-300px',
          left: '50%',
          transform: 'translateX(-50%)',
          borderRadius: '50%'
        }
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ textAlign: 'center', mb: 4, color: 'white' }}>
          <Typography variant="h2" fontWeight="bold" gutterBottom sx={{ background: 'linear-gradient(45deg, #2196F3, #21CBF3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Join Our Community
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            Connect, Network, and Grow with Alumni Worldwide
          </Typography>
        </Box>

        <Card sx={{ p: 6, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', borderRadius: 3, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', maxWidth: '900px', mx: 'auto' }}>
          <Typography variant="h4" align="center" fontWeight="bold" gutterBottom>
            Create Your Account
          </Typography>
          <Typography variant="body1" align="center" color="textSecondary" gutterBottom sx={{ mb: 4 }}>
            Start your journey with us today
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
              <Box sx={{ position: 'relative' }}>
                <Avatar src={preview} sx={{ width: 100, height: 100 }} />
                <IconButton
                  component="label"
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    bgcolor: 'primary.main',
                    color: 'white',
                    '&:hover': { bgcolor: 'primary.dark' }
                  }}
                >
                  <PhotoCamera />
                  <input type="file" hidden accept="image/jpeg,image/jpg,image/png" onChange={handleFileChange} />
                </IconButton>
              </Box>
            </Box>
            <Typography variant="caption" display="block" align="center" color="textSecondary" sx={{ mb: 2 }}>
              Profile photo (optional, max 5MB)
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
              <TextField
                fullWidth
                label="First Name *"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                error={!!validationErrors.FirstName}
                helperText={validationErrors.FirstName?.[0] || "2-50 characters"}
                inputProps={{ minLength: 2, maxLength: 50 }}
              />
              <TextField
                fullWidth
                label="Last Name *"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                error={!!validationErrors.LastName}
                helperText={validationErrors.LastName?.[0] || "2-50 characters"}
                inputProps={{ minLength: 2, maxLength: 50 }}
              />
            </Box>

            <TextField
              fullWidth
              label="Email *"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              error={!!validationErrors.Email}
              helperText={validationErrors.Email?.[0] || "Valid email address"}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Password *"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
              error={!!validationErrors.Password || (formData.password && !passwordValidation.isValid)}
              helperText={validationErrors.Password?.[0]}
              sx={{ mb: 1 }}
            />
            
            <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Chip 
                label="8+ chars" 
                size="small" 
                color={passwordValidation.isLongEnough ? "success" : "default"}
                icon={passwordValidation.isLongEnough ? <CheckCircle /> : undefined}
              />
              <Chip 
                label="Uppercase" 
                size="small" 
                color={passwordValidation.hasUpper ? "success" : "default"}
                icon={passwordValidation.hasUpper ? <CheckCircle /> : undefined}
              />
              <Chip 
                label="Lowercase" 
                size="small" 
                color={passwordValidation.hasLower ? "success" : "default"}
                icon={passwordValidation.hasLower ? <CheckCircle /> : undefined}
              />
              <Chip 
                label="Number" 
                size="small" 
                color={passwordValidation.hasNumber ? "success" : "default"}
                icon={passwordValidation.hasNumber ? <CheckCircle /> : undefined}
              />
              <Chip 
                label="Special char" 
                size="small" 
                color={passwordValidation.hasSpecial ? "success" : "default"}
                icon={passwordValidation.hasSpecial ? <CheckCircle /> : undefined}
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
              <TextField
                fullWidth
                label="Phone Number"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                onBlur={handleBlur}
                error={!!validationErrors.PhoneNumber || (formData.phoneNumber && !validatePhone(formData.phoneNumber))}
                helperText={validationErrors.PhoneNumber?.[0] || "10 digits, starts with 6-9"}
                placeholder="9876543210"
              />
              <TextField
                fullWidth
                select
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                error={!!validationErrors.Gender}
                helperText={validationErrors.Gender?.[0]}
              >
                <MenuItem value="">Select Gender</MenuItem>
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
              <TextField
                fullWidth
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString().split('T')[0] : ''}
                onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: new Date(e.target.value) }))}
                InputLabelProps={{ shrink: true }}
                inputProps={{ max: new Date().toISOString().split('T')[0] }}
                error={!!validationErrors.DateOfBirth}
                helperText={validationErrors.DateOfBirth?.[0] || "No future dates"}
              />
              <TextField
                fullWidth
                select
                label="Register As *"
                name="roleId"
                value={formData.roleId}
                onChange={handleChange}
                required
                error={!!validationErrors.RoleId}
                helperText={validationErrors.RoleId?.[0]}
              >
                <MenuItem value={3}>Alumni</MenuItem>
                <MenuItem value={2}>Faculty</MenuItem>
              </TextField>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading || !passwordValidation.isValid}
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
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>

            <Typography variant="body2" align="center" color="textSecondary">
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#667eea', textDecoration: 'none', fontWeight: 'bold' }}>
                Sign in here
              </Link>
            </Typography>
            
            <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid #e0e0e0', textAlign: 'center' }}>
              <Typography variant="caption" color="textSecondary" display="block" sx={{ mb: 1 }}>
                By registering, you agree to our Terms of Service and Privacy Policy
              </Typography>
              <Typography variant="caption" color="textSecondary">
                🔒 Your data is secure and encrypted
              </Typography>
            </Box>
          </Box>
        </Card>
      </Container>
    </Box>
  );
}