import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Avatar, Button, Paper, Divider, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Checkbox, FormControlLabel, IconButton, Card, Chip } from '@mui/material';
import { Edit, Add, Email, Phone, Person, Delete, Work, School, Cake, LocationOn, CalendarToday, Badge } from '@mui/icons-material';
import { getUserById } from '../../api/user.api';
import { getAlumniProfileByUserId } from '../../api/alumni.api';
import { getEducationsByProfile, addEducation, updateEducation, deleteEducation } from '../../api/education.api';
import { getEmploymentsByProfile, addEmployment, updateEmployment, deleteEmployment } from '../../api/employment.api';
import type { UserProfileDto } from '../../types/User';
import type { AlumniDto } from '../../types/Alumni';
import type { EducationDto, EducationCreateDto } from '../../types/Education';
import type { EmploymentDto, EmploymentCreateDto } from '../../types/Employment';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';
import { tokenstore } from '../../auth/tokenstore';
import { jwtDecode } from 'jwt-decode';

export function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfileDto | null>(null);
  const [alumniProfile, setAlumniProfile] = useState<AlumniDto | null>(null);
  const [educations, setEducations] = useState<EducationDto[]>([]);
  const [employments, setEmployments] = useState<EmploymentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [eduDialog, setEduDialog] = useState<{ open: boolean; edit?: EducationDto }>({ open: false });
  const [empDialog, setEmpDialog] = useState<{ open: boolean; edit?: EmploymentDto }>({ open: false });
  const [eduForm, setEduForm] = useState<EducationCreateDto>({ alumniProfileId: '', institution: '', degree: '', startYear: new Date().getFullYear() });
  const [empForm, setEmpForm] = useState<EmploymentCreateDto>({ alumniProfileId: '', company: '', title: '', isCurrent: false });
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const token = tokenstore.get();
      if (!token) return;
      
      const decoded: any = jwtDecode(token);
      const userId = decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
      const role = tokenstore.getrole();
      
      const userData = await getUserById(userId);
      setUser(userData);
      
      if (role === 'Alumni') {
        try {
          const myProfile = await getAlumniProfileByUserId(userId);
          setAlumniProfile(myProfile);
          if (myProfile) {
            loadEducations(myProfile.id);
            loadEmployments(myProfile.id);
          }
        } catch (error: any) {
          console.error('Error loading alumni profile:', error);
        }
      }
    } catch (error) {
      showSnackbar('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadEducations = async (profileId: string) => {
    try {
      const data = await getEducationsByProfile(profileId);
      setEducations(data);
    } catch (error) {
      console.error('Failed to load educations:', error);
    }
  };

  const loadEmployments = async (profileId: string) => {
    try {
      const data = await getEmploymentsByProfile(profileId);
      setEmployments(data);
    } catch (error) {
      console.error('Failed to load employments:', error);
    }
  };

  const handleAddEducation = async () => {
    if (!alumniProfile) return;
    try {
      await addEducation({ ...eduForm, alumniProfileId: alumniProfile.id });
      showSnackbar('Education added', 'success');
      setEduDialog({ open: false });
      loadEducations(alumniProfile.id);
    } catch (error) {
      showSnackbar('Failed to add education', 'error');
    }
  };

  const handleUpdateEducation = async () => {
    if (!eduDialog.edit) return;
    try {
      await updateEducation(eduDialog.edit.id, eduForm);
      showSnackbar('Education updated', 'success');
      setEduDialog({ open: false });
      if (alumniProfile) loadEducations(alumniProfile.id);
    } catch (error) {
      showSnackbar('Failed to update education', 'error');
    }
  };

  const handleDeleteEducation = async (id: number) => {
    if (!confirm('Delete this education record?')) return;
    try {
      await deleteEducation(id);
      showSnackbar('Education deleted', 'success');
      if (alumniProfile) loadEducations(alumniProfile.id);
    } catch (error) {
      showSnackbar('Failed to delete education', 'error');
    }
  };

  const handleAddEmployment = async () => {
    if (!alumniProfile) return;
    try {
      await addEmployment({ ...empForm, alumniProfileId: alumniProfile.id });
      showSnackbar('Employment added', 'success');
      setEmpDialog({ open: false });
      loadEmployments(alumniProfile.id);
    } catch (error) {
      showSnackbar('Failed to add employment', 'error');
    }
  };

  const handleUpdateEmployment = async () => {
    if (!empDialog.edit) return;
    try {
      await updateEmployment(empDialog.edit.id, empForm);
      showSnackbar('Employment updated', 'success');
      setEmpDialog({ open: false });
      if (alumniProfile) loadEmployments(alumniProfile.id);
    } catch (error) {
      showSnackbar('Failed to update employment', 'error');
    }
  };

  const handleDeleteEmployment = async (id: number) => {
    if (!confirm('Delete this employment record?')) return;
    try {
      await deleteEmployment(id);
      showSnackbar('Employment deleted', 'success');
      if (alumniProfile) loadEmployments(alumniProfile.id);
    } catch (error) {
      showSnackbar('Failed to delete employment', 'error');
    }
  };

  if (loading) return <Loader />;
  if (!user) return <Typography>Profile not found</Typography>;

  const imageUrl = user.profileImageUrl?.startsWith('http') 
    ? user.profileImageUrl 
    : user.profileImageUrl ? `https://localhost:7206${user.profileImageUrl}` : null;

  return (
    <Box sx={{ minHeight: '100vh', p: 4, background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
        {/* Cover & Profile Header */}
        <Paper sx={{ borderRadius: 3, overflow: 'hidden', background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)', border: '1px solid rgba(102, 126, 234, 0.2)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)', mb: 3 }}>
          {/* Cover Image */}
          <Box sx={{ height: 250, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', position: 'relative' }}>
            <Box sx={{ position: 'absolute', bottom: -60, left: 40 }}>
              <Avatar
                src={imageUrl || undefined}
                sx={{ 
                  width: 180, 
                  height: 180, 
                  border: '6px solid white', 
                  boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                }}
              >
                <Typography variant="h2" fontWeight="bold">{user.fullName?.charAt(0)}</Typography>
              </Avatar>
            </Box>
          </Box>

          {/* Profile Info */}
          <Box sx={{ pt: 8, px: 4, pb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="h3" fontWeight="bold" gutterBottom sx={{ color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
                  {user.fullName}
                </Typography>
                <Chip 
                  label={tokenstore.getrole() || 'User'} 
                  sx={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '0.9rem',
                    mb: 2
                  }} 
                />
              </Box>
              <Button
                variant="contained"
                size="large"
                startIcon={<Edit />}
                onClick={() => navigate('/profile/edit')}
                sx={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 20px rgba(102,126,234,0.6)'
                  }
                }}
              >
                Edit Profile
              </Button>
            </Box>

            {/* Contact Info Grid */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 3, mt: 3 }}>
              <Card sx={{ p: 2.5, borderRadius: 2, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.2)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.3s', '&:hover': { boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)', transform: 'translateY(-2px)' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ p: 1.5, borderRadius: 2, background: 'rgba(102, 126, 234, 0.2)' }}>
                    <Email sx={{ color: '#667eea' }} />
                  </Box>
                  <Box>
                    <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>Email</Typography>
                    <Typography variant="body2" fontWeight="600" sx={{ color: '#fff' }}>{user.email}</Typography>
                  </Box>
                </Box>
              </Card>

              {user.phoneNumber && (
                <Card sx={{ p: 2.5, borderRadius: 2, background: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.2)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.3s', '&:hover': { boxShadow: '0 4px 16px rgba(33, 150, 243, 0.3)', transform: 'translateY(-2px)' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, background: 'rgba(33, 150, 243, 0.2)' }}>
                      <Phone sx={{ color: '#2196F3' }} />
                    </Box>
                    <Box>
                      <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>Phone</Typography>
                      <Typography variant="body2" fontWeight="600" sx={{ color: '#fff' }}>{user.phoneNumber}</Typography>
                    </Box>
                  </Box>
                </Card>
              )}

              {user.gender && (
                <Card sx={{ p: 2.5, borderRadius: 2, background: 'rgba(255, 152, 0, 0.1)', border: '1px solid rgba(255, 152, 0, 0.2)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.3s', '&:hover': { boxShadow: '0 4px 16px rgba(255, 152, 0, 0.3)', transform: 'translateY(-2px)' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, background: 'rgba(255, 152, 0, 0.2)' }}>
                      <Person sx={{ color: '#FF9800' }} />
                    </Box>
                    <Box>
                      <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>Gender</Typography>
                      <Typography variant="body2" fontWeight="600" sx={{ color: '#fff' }}>{user.gender}</Typography>
                    </Box>
                  </Box>
                </Card>
              )}

              {user.dateOfBirth && (
                <Card sx={{ p: 2.5, borderRadius: 2, background: 'rgba(76, 175, 80, 0.1)', border: '1px solid rgba(76, 175, 80, 0.2)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.3s', '&:hover': { boxShadow: '0 4px 16px rgba(76, 175, 80, 0.3)', transform: 'translateY(-2px)' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, background: 'rgba(76, 175, 80, 0.2)' }}>
                      <Cake sx={{ color: '#4CAF50' }} />
                    </Box>
                    <Box>
                      <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>Birthday</Typography>
                      <Typography variant="body2" fontWeight="600" sx={{ color: '#fff' }}>{new Date(user.dateOfBirth).toLocaleDateString()}</Typography>
                    </Box>
                  </Box>
                </Card>
              )}
            </Box>
          </Box>
        </Paper>

        {/* Alumni Profile Section */}
        {tokenstore.getrole() === 'Alumni' && (
          <Paper sx={{ p: 4, borderRadius: 3, background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)', border: '1px solid rgba(102, 126, 234, 0.2)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)', mb: 3 }}>
            {!alumniProfile ? (
              <Box sx={{ textAlign: 'center', py: 6, background: 'linear-gradient(135deg, rgba(102,126,234,0.05) 0%, rgba(118,75,162,0.05) 100%)', borderRadius: 3 }}>
                <Box sx={{ mb: 3 }}>
                  <School sx={{ fontSize: 80, color: '#667eea', opacity: 0.3 }} />
                </Box>
                <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: '#fff' }}>
                  Complete Your Alumni Profile
                </Typography>
                <Typography variant="body1" sx={{ mb: 4, maxWidth: 600, mx: 'auto', color: 'rgba(255,255,255,0.7)' }}>
                  🎓 Showcase your academic journey and professional achievements<br/>
                  🤝 Connect with fellow alumni from your batch<br/>
                  💼 Share your career milestones and inspire others
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<Add />}
                  onClick={() => navigate('/alumni/create-profile')}
                  sx={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    px: 5,
                    py: 2,
                    fontSize: '1.1rem',
                    borderRadius: 3,
                    boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 20px rgba(102,126,234,0.6)'
                    }
                  }}
                >
                  Create Alumni Profile
                </Button>
              </Box>
            ) : (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                      <School sx={{ color: 'white', fontSize: 32 }} />
                    </Box>
                    <Box>
                      <Typography variant="h4" fontWeight="bold" sx={{ color: '#fff' }}>Alumni Profile</Typography>
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>Your academic and professional journey</Typography>
                    </Box>
                  </Box>
                  <Button 
                    variant="contained" 
                    size="large"
                    startIcon={<Edit />} 
                    onClick={() => navigate(`/alumni/update-profile/${alumniProfile.id}`)}
                    sx={{ 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      px: 4,
                      py: 1.5,
                      borderRadius: 3,
                      boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 6px 20px rgba(102,126,234,0.6)'
                      }
                    }}
                  >
                    Edit Alumni Profile
                  </Button>
                </Box>
                
                {/* Alumni Info Cards */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3, mb: 4 }}>
                  <Card sx={{ p: 3, borderRadius: 2, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.3)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.3s', '&:hover': { boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)', transform: 'translateY(-2px)' } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Box sx={{ p: 1.5, borderRadius: 2, background: 'rgba(102, 126, 234, 0.2)' }}>
                        <School sx={{ color: '#667eea' }} />
                      </Box>
                      <Typography variant="h6" fontWeight="600" sx={{ color: '#fff' }}>Academic Details</Typography>
                    </Box>
                    <Box sx={{ pl: 7 }}>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>Department</Typography>
                        <Typography variant="body1" fontWeight="600" sx={{ color: '#fff' }}>{alumniProfile.department}</Typography>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>College</Typography>
                        <Typography variant="body1" fontWeight="600" sx={{ color: '#fff' }}>{alumniProfile.collegeName}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>Graduation Year</Typography>
                        <Chip label={alumniProfile.graduationYear} sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', fontWeight: 'bold', mt: 0.5 }} />
                      </Box>
                    </Box>
                  </Card>

                  {alumniProfile.location && (
                    <Card sx={{ p: 3, borderRadius: 2, background: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.3)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.3s', '&:hover': { boxShadow: '0 4px 16px rgba(33, 150, 243, 0.3)', transform: 'translateY(-2px)' } }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Box sx={{ p: 1.5, borderRadius: 2, background: 'rgba(33, 150, 243, 0.2)' }}>
                          <LocationOn sx={{ color: '#2196F3' }} />
                        </Box>
                        <Typography variant="h6" fontWeight="600" sx={{ color: '#fff' }}>Location</Typography>
                      </Box>
                      <Box sx={{ pl: 7 }}>
                        <Typography variant="body1" fontWeight="600" sx={{ color: '#fff' }}>{alumniProfile.location}</Typography>
                      </Box>
                    </Card>
                  )}
                </Box>

                {alumniProfile.bio && (
                  <Card sx={{ p: 3, borderRadius: 2, mb: 4, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.2)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                    <Typography variant="h6" fontWeight="600" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#fff' }}>
                      <Badge sx={{ color: '#667eea' }} /> About Me
                    </Typography>
                    <Typography variant="body1" sx={{ lineHeight: 1.8, color: 'rgba(255,255,255,0.7)' }}>{alumniProfile.bio}</Typography>
                  </Card>
                )}

                {/* Education Section */}
                <Box sx={{ mb: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#fff' }}>
                      <School sx={{ color: '#667eea' }} /> Education
                    </Typography>
                    <Button 
                      startIcon={<Add />} 
                      variant="contained" 
                      onClick={() => { setEduForm({ alumniProfileId: alumniProfile.id, institution: '', degree: '', startYear: new Date().getFullYear() }); setEduDialog({ open: true }); }}
                      sx={{ 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        borderRadius: 2,
                        '&:hover': { background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)' }
                      }}
                    >
                      Add Education
                    </Button>
                  </Box>
                  {educations.length === 0 ? (
                    <Card sx={{ p: 4, textAlign: 'center', background: 'rgba(102,126,234,0.1)', border: '1px solid rgba(102, 126, 234, 0.2)', borderRadius: 2 }}>
                      <School sx={{ fontSize: 48, color: '#667eea', opacity: 0.3, mb: 2 }} />
                      <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>No education records yet. Add your academic background!</Typography>
                    </Card>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {educations.map((edu) => (
                        <Card key={edu.id} sx={{ p: 3, borderRadius: 2, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.2)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.3s', '&:hover': { boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)', transform: 'translateY(-2px)' } }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box sx={{ display: 'flex', gap: 2, flex: 1 }}>
                              <Box sx={{ p: 1.5, borderRadius: 2, background: 'rgba(102, 126, 234, 0.2)', height: 'fit-content' }}>
                                <School sx={{ color: '#667eea' }} />
                              </Box>
                              <Box>
                                <Typography variant="h6" fontWeight="600" sx={{ color: '#fff' }}>{edu.degree}</Typography>
                                <Typography variant="body1" gutterBottom sx={{ color: 'rgba(255,255,255,0.7)' }}>{edu.institution}</Typography>
                                <Chip label={`${edu.startYear} - ${edu.endYear || 'Present'}`} size="small" sx={{ background: '#667eea15', color: '#667eea', fontWeight: 'bold' }} />
                              </Box>
                            </Box>
                            <Box>
                              <IconButton size="small" onClick={() => { setEduForm(edu); setEduDialog({ open: true, edit: edu }); }} sx={{ '&:hover': { background: '#667eea15' } }}><Edit sx={{ color: '#667eea' }} /></IconButton>
                              <IconButton size="small" onClick={() => handleDeleteEducation(edu.id)} sx={{ '&:hover': { background: '#ff000015' } }}><Delete sx={{ color: '#f44336' }} /></IconButton>
                            </Box>
                          </Box>
                        </Card>
                      ))}
                    </Box>
                  )}
                </Box>

                {/* Employment Section */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#fff' }}>
                      <Work sx={{ color: '#2196F3' }} /> Employment
                    </Typography>
                    <Button 
                      startIcon={<Add />} 
                      variant="contained" 
                      onClick={() => { setEmpForm({ alumniProfileId: alumniProfile.id, company: '', title: '', isCurrent: false }); setEmpDialog({ open: true }); }}
                      sx={{ 
                        background: 'linear-gradient(135deg, #2196F3 0%, #21CBF3 100%)',
                        borderRadius: 2,
                        '&:hover': { background: 'linear-gradient(135deg, #21CBF3 0%, #2196F3 100%)' }
                      }}
                    >
                      Add Employment
                    </Button>
                  </Box>
                  {employments.length === 0 ? (
                    <Card sx={{ p: 4, textAlign: 'center', background: 'rgba(33,150,243,0.1)', border: '1px solid rgba(33, 150, 243, 0.2)', borderRadius: 2 }}>
                      <Work sx={{ fontSize: 48, color: '#2196F3', opacity: 0.3, mb: 2 }} />
                      <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>No employment records yet. Add your work experience!</Typography>
                    </Card>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {employments.map((emp) => (
                        <Card key={emp.id} sx={{ p: 3, borderRadius: 2, background: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.2)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transition: 'all 0.3s', '&:hover': { boxShadow: '0 4px 16px rgba(33, 150, 243, 0.3)', transform: 'translateY(-2px)' } }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box sx={{ display: 'flex', gap: 2, flex: 1 }}>
                              <Box sx={{ p: 1.5, borderRadius: 2, background: 'rgba(33, 150, 243, 0.2)', height: 'fit-content' }}>
                                <Work sx={{ color: '#2196F3' }} />
                              </Box>
                              <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                  <Typography variant="h6" fontWeight="600" sx={{ color: '#fff' }}>{emp.title}</Typography>
                                  {emp.isCurrent && <Chip label="Current" sx={{ background: '#4CAF50', color: 'white', fontWeight: 'bold' }} size="small" />}
                                </Box>
                                <Typography variant="body1" gutterBottom sx={{ color: 'rgba(255,255,255,0.7)' }}>{emp.company}</Typography>
                                <Chip label={`${emp.startDate ? new Date(emp.startDate).toLocaleDateString() : 'N/A'} - ${emp.isCurrent ? 'Present' : emp.endDate ? new Date(emp.endDate).toLocaleDateString() : 'N/A'}`} size="small" sx={{ background: '#2196F315', color: '#2196F3', fontWeight: 'bold' }} />
                              </Box>
                            </Box>
                            <Box>
                              <IconButton size="small" onClick={() => { setEmpForm(emp); setEmpDialog({ open: true, edit: emp }); }} sx={{ '&:hover': { background: '#2196F315' } }}><Edit sx={{ color: '#2196F3' }} /></IconButton>
                              <IconButton size="small" onClick={() => handleDeleteEmployment(emp.id)} sx={{ '&:hover': { background: '#ff000015' } }}><Delete sx={{ color: '#f44336' }} /></IconButton>
                            </Box>
                          </Box>
                        </Card>
                      ))}
                    </Box>
                  )}
                </Box>
              </Box>
            )}
          </Paper>
        )}
      </Box>

      {/* Education Dialog */}
      <Dialog open={eduDialog.open} onClose={() => setEduDialog({ open: false })} maxWidth="sm" fullWidth>
        <DialogTitle>{eduDialog.edit ? 'Edit Education' : 'Add Education'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Institution" value={eduForm.institution} onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })} sx={{ mt: 2, mb: 2 }} required />
          <TextField fullWidth label="Degree" value={eduForm.degree} onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })} sx={{ mb: 2 }} required />
          <TextField fullWidth label="Start Year" type="number" value={eduForm.startYear} onChange={(e) => setEduForm({ ...eduForm, startYear: parseInt(e.target.value) })} sx={{ mb: 2 }} required />
          <TextField fullWidth label="End Year (Optional)" type="number" value={eduForm.endYear || ''} onChange={(e) => setEduForm({ ...eduForm, endYear: e.target.value ? parseInt(e.target.value) : undefined })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEduDialog({ open: false })}>Cancel</Button>
          <Button onClick={eduDialog.edit ? handleUpdateEducation : handleAddEducation} variant="contained">{eduDialog.edit ? 'Update' : 'Add'}</Button>
        </DialogActions>
      </Dialog>

      {/* Employment Dialog */}
      <Dialog open={empDialog.open} onClose={() => setEmpDialog({ open: false })} maxWidth="sm" fullWidth>
        <DialogTitle>{empDialog.edit ? 'Edit Employment' : 'Add Employment'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Company" value={empForm.company} onChange={(e) => setEmpForm({ ...empForm, company: e.target.value })} sx={{ mt: 2, mb: 2 }} required />
          <TextField fullWidth label="Job Title" value={empForm.title} onChange={(e) => setEmpForm({ ...empForm, title: e.target.value })} sx={{ mb: 2 }} required />
          <TextField fullWidth label="Start Date" type="date" value={empForm.startDate || ''} onChange={(e) => setEmpForm({ ...empForm, startDate: e.target.value })} InputLabelProps={{ shrink: true }} sx={{ mb: 2 }} />
          <TextField fullWidth label="End Date" type="date" value={empForm.endDate || ''} onChange={(e) => setEmpForm({ ...empForm, endDate: e.target.value })} InputLabelProps={{ shrink: true }} sx={{ mb: 2 }} disabled={empForm.isCurrent} />
          <FormControlLabel control={<Checkbox checked={empForm.isCurrent} onChange={(e) => setEmpForm({ ...empForm, isCurrent: e.target.checked, endDate: e.target.checked ? undefined : empForm.endDate })} />} label="Currently working here" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmpDialog({ open: false })}>Cancel</Button>
          <Button onClick={empDialog.edit ? handleUpdateEmployment : handleAddEmployment} variant="contained">{empDialog.edit ? 'Update' : 'Add'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}