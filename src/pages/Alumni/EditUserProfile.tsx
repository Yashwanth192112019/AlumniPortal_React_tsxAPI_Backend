import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, Container, Avatar, IconButton, MenuItem } from '@mui/material';
import { PhotoCamera, ArrowBack } from '@mui/icons-material';
import { getUserById, updateUserProfile } from '../../api/user.api';
import type { UserProfileDto, UserUpdateDto } from '../../types/User';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';
import { tokenstore } from '../../auth/tokenstore';
import { jwtDecode } from 'jwt-decode';

export function EditUserProfile() {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfileDto | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [formData, setFormData] = useState<UserUpdateDto>({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    gender: '',
    dateOfBirth: undefined,
    profileImage: undefined
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = tokenstore.get();
      if (!token) return;
      
      const decoded: any = jwtDecode(token);
      const userId = decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
      
      const userData = await getUserById(userId);
      console.log('Full user data:', userData);
      setUser(userData);
      
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        phoneNumber: userData.phoneNumber || '',
        gender: userData.gender || '',
        dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth) : undefined
      });
      
      if (userData.profileImageUrl) {
        const imageUrl = userData.profileImageUrl.startsWith('http') 
          ? userData.profileImageUrl 
          : `https://localhost:7206${userData.profileImageUrl}`;
        setPreview(imageUrl);
      }
    } catch (error) {
      showSnackbar('Failed to load user data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await updateUserProfile(user.id, formData);
      showSnackbar('Profile updated successfully', 'success');
      navigate('/profile');
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Failed to update profile', 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, profileImage: file }));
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
            Edit User Profile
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

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              label="First Name"
              value={formData.firstName}
              onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
              required
            />
            <TextField
              fullWidth
              label="Last Name"
              value={formData.lastName}
              onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
              required
            />
          </Box>

          <TextField
            fullWidth
            label="Email"
            value={user?.email}
            disabled
            sx={{ mb: 2 }}
            helperText="Email cannot be changed"
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <TextField
              fullWidth
              label="Phone Number"
              value={formData.phoneNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
              placeholder="10-digit number"
            />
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
          </Box>

          <TextField
            fullWidth
            label="Date of Birth"
            type="date"
            value={formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString().split('T')[0] : ''}
            onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: new Date(e.target.value) }))}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: new Date().toISOString().split('T')[0] }}
            sx={{ mb: 3 }}
          />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => navigate('/profile')}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ flex: 1 }}>
              Save Changes
            </Button>
          </Box>
        </Box>
      </Card>


    </Container>
  );
}