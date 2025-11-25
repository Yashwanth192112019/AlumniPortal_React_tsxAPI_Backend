import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, Container, Avatar, IconButton, Checkbox, FormControlLabel, MenuItem } from '@mui/material';
import { PhotoCamera, ArrowBack } from '@mui/icons-material';
import { getAlumniProfile, updateAlumniProfile } from '../../api/alumni.api';
import type { AlumniCreateDto, AlumniDto } from '../../types/Alumni';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';

export function UpdateAlumniProfile() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<AlumniCreateDto>({
    fullName: '',
    phone: '',
    graduationYear: new Date().getFullYear(),
    department: '',
    collegeName: 'ABC College of Engineering',
    gender: '',
    location: '',
    linkedInUrl: '',
    bio: '',
    profileVisibleToPublic: true
  });

  useEffect(() => {
    loadAlumniProfile();
  }, [id]);

  const loadAlumniProfile = async () => {
    if (!id) return;
    try {
      const profile = await getAlumniProfile(id as any);
      setFormData({
        fullName: profile.fullName,
        phone: profile.phone || '',
        graduationYear: profile.graduationYear,
        department: profile.department,
        collegeName: profile.collegeName || 'ABC College of Engineering',
        gender: profile.gender || '',
        location: profile.location || '',
        linkedInUrl: profile.linkedInUrl || '',
        bio: profile.bio || '',
        profileVisibleToPublic: profile.profileVisibleToPublic
      });

      if (profile.alumniProfileImage) {
        const imageUrl = profile.alumniProfileImage.startsWith('http')
          ? profile.alumniProfileImage
          : `https://localhost:7206${profile.alumniProfileImage}`;
        setPreview(imageUrl);
      }
    } catch (error) {
      showSnackbar('Failed to load alumni profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const validateField = (name: string, value: any) => {
    const newErrors = { ...errors };
    
    switch(name) {
      case 'fullName':
        if (value.length < 3 || value.length > 100) {
          newErrors.fullName = 'Full name must be 3-100 characters';
        } else {
          delete newErrors.fullName;
        }
        break;
      case 'phone':
        if (!/^[6-9]\d{9}$/.test(value)) {
          newErrors.phone = 'Must be 10-digit number starting with 6-9';
        } else {
          delete newErrors.phone;
        }
        break;
      case 'graduationYear':
        if (value < 1950 || value > 2030) {
          newErrors.graduationYear = 'Year must be between 1950-2030';
        } else {
          delete newErrors.graduationYear;
        }
        break;
      case 'linkedInUrl':
        if (!value || !value.trim()) {
          newErrors.linkedInUrl = 'LinkedIn URL is required';
        } else if (!/^https?:\/\/.+/.test(value)) {
          newErrors.linkedInUrl = 'Must be a valid URL (http:// or https://)';
        } else {
          delete newErrors.linkedInUrl;
        }
        break;
    }
    
    setErrors(newErrors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (Object.keys(errors).length > 0) {
      showSnackbar('Please fix validation errors', 'error');
      return;
    }

    if (!id) return;
    
    try {
      await updateAlumniProfile(id, formData);
      showSnackbar('Alumni profile updated successfully!', 'success');
      navigate('/profile');
    } catch (error: any) {
      const errorMsg = error.response?.data?.errors 
        ? Object.values(error.response.data.errors).flat().join(', ')
        : error.response?.data?.message || 'Failed to update profile';
      showSnackbar(errorMsg, 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp'];
      const extension = file.name.split('.').pop()?.toLowerCase();
      
      if (!extension || !validExtensions.includes(extension)) {
        showSnackbar('Image must be jpg, jpeg, png, gif, or bmp', 'error');
        return;
      }
      
      setFormData(prev => ({ ...prev, profileimage: file }));
      setPreview(URL.createObjectURL(file));
    }
  };

  if (loading) return <Loader />;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Card sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={() => navigate('/profile')} sx={{ mr: 2 }}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h4">
            Update Alumni Profile
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar src={preview} sx={{ width: 120, height: 120 }} />
              <IconButton
                component="label"
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  bgcolor: 'primary.main',
                  color: 'white'
                }}
              >
                <PhotoCamera />
                <input type="file" hidden accept="image/*" onChange={handleFileChange} />
              </IconButton>
            </Box>
          </Box>

          <TextField
            fullWidth
            label="Full Name *"
            value={formData.fullName}
            onChange={(e) => {
              setFormData(prev => ({ ...prev, fullName: e.target.value }));
              validateField('fullName', e.target.value);
            }}
            error={!!errors.fullName}
            helperText={errors.fullName || '3-100 characters'}
            required
            sx={{ mb: 2 }}
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              label="Phone *"
              value={formData.phone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                setFormData(prev => ({ ...prev, phone: value }));
                validateField('phone', value);
              }}
              error={!!errors.phone}
              helperText={errors.phone || '10-digit starting with 6-9'}
              required
            />
            <TextField
              fullWidth
              label="Graduation Year *"
              type="number"
              value={formData.graduationYear}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                setFormData(prev => ({ ...prev, graduationYear: value }));
                validateField('graduationYear', value);
              }}
              error={!!errors.graduationYear}
              helperText={errors.graduationYear || '1950-2030'}
              required
              inputProps={{ min: 1950, max: 2030 }}
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              label="Department *"
              value={formData.department}
              onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
              helperText="e.g., Computer Science, Mechanical"
              required
            />
            <TextField
              fullWidth
              label="College Name"
              value={formData.collegeName}
              onChange={(e) => setFormData(prev => ({ ...prev, collegeName: e.target.value }))}
              helperText="Default: ABC College of Engineering"
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              select
              label="Gender"
              value={formData.gender}
              onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
            >
              <MenuItem value="">Select Gender</MenuItem>
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>
            <TextField
              fullWidth
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
            />
          </Box>

          <TextField
            fullWidth
            label="LinkedIn URL *"
            value={formData.linkedInUrl}
            onChange={(e) => {
              setFormData(prev => ({ ...prev, linkedInUrl: e.target.value }));
              validateField('linkedInUrl', e.target.value);
            }}
            error={!!errors.linkedInUrl}
            helperText={errors.linkedInUrl || 'Required: e.g., https://linkedin.com/in/yourprofile'}
            required
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Bio"
            multiline
            rows={3}
            value={formData.bio}
            onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
            inputProps={{ maxLength: 500 }}
            helperText={`${formData.bio?.length || 0}/500 characters`}
            sx={{ mb: 3 }}
          />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => navigate('/profile')}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ flex: 1 }}>
              Update Profile
            </Button>
          </Box>
        </Box>
      </Card>
    </Container>
  );
}
