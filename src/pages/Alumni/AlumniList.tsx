import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Avatar, Button, Grid, Tabs, Tab, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Divider } from '@mui/material';
import { LinkedIn, LocationOn, School, CheckCircle, Cancel, Work, Email, Phone, Person } from '@mui/icons-material';
import { getAlumniProfiles, approveAlumniProfile, deleteAlumniProfile } from '../../api/alumni.api';
import { getEducationsByProfile } from '../../api/education.api';
import { getEmploymentsByProfile } from '../../api/employment.api';
import { sendConnectionRequest, getAcceptedConnections, getSentRequests } from '../../api/connection.api';
import { useNavigate } from 'react-router-dom';
import type { AlumniDto } from '../../types/Alumni';
import type { EducationDto } from '../../types/Education';
import type { EmploymentDto } from '../../types/Employment';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';
import { tokenstore } from '../../auth/tokenstore';
import { jwtDecode } from 'jwt-decode';

export function AlumniList() {
  const navigate = useNavigate();
  const [alumni, setAlumni] = useState<AlumniDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [detailDialog, setDetailDialog] = useState<{ open: boolean; profile: AlumniDto | null; educations: EducationDto[]; employments: EmploymentDto[] }>({ open: false, profile: null, educations: [], employments: [] });
  const [connectedUserIds, setConnectedUserIds] = useState<Set<string>>(new Set());
  const [sentRequestUserIds, setSentRequestUserIds] = useState<Set<string>>(new Set());
  const { showSnackbar } = useSnackbar();
  const role = tokenstore.getrole();
  const [currentUserId, setCurrentUserId] = useState<string>('');

  useEffect(() => {
    const token = tokenstore.get();
    if (token) {
      const decoded: any = jwtDecode(token);
      const userId = decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
      setCurrentUserId(userId);
    }
    loadAlumni();
  }, []);

  const loadAlumni = async () => {
    try {
      const [data, connections, sentRequests] = await Promise.all([
        getAlumniProfiles(),
        getAcceptedConnections().catch(() => []),
        getSentRequests().catch(() => [])
      ]);
      setAlumni(data);
      
      const connectedIds = new Set(connections.map(c => c.requesterId === tokenstore.get() ? c.receiverId : c.requesterId));
      const sentIds = new Set(sentRequests.map(r => r.receiverId));
      setConnectedUserIds(connectedIds);
      setSentRequestUserIds(sentIds);
    } catch (error) {
      showSnackbar('Failed to load alumni', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await approveAlumniProfile(id);
      showSnackbar('Alumni profile approved', 'success');
      setDetailDialog({ open: false, profile: null, educations: [], employments: [] });
      loadAlumni();
    } catch (error: any) {
      console.error('Approval error:', error.response?.data);
      showSnackbar('Failed to approve profile', 'error');
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm('Reject and delete this alumni profile?')) return;
    try {
      await deleteAlumniProfile(id);
      showSnackbar('Alumni profile rejected', 'success');
      setDetailDialog({ open: false, profile: null, educations: [], employments: [] });
      loadAlumni();
    } catch (error) {
      showSnackbar('Failed to reject profile', 'error');
    }
  };

  const handleViewDetails = async (profile: AlumniDto) => {
    try {
      console.log('Loading details for alumni profile ID:', profile.id);
      const [educations, employments] = await Promise.all([
        getEducationsByProfile(profile.id).catch((err) => { console.error('Education fetch error:', err); return []; }),
        getEmploymentsByProfile(profile.id).catch((err) => { console.error('Employment fetch error:', err); return []; })
      ]);
      console.log('Loaded educations:', educations);
      console.log('Loaded employments:', employments);
      setDetailDialog({ open: true, profile, educations, employments });
    } catch (error) {
      console.error('Failed to load profile details:', error);
      showSnackbar('Failed to load profile details', 'error');
    }
  };

  const handleConnect = async (userId: string) => {
    if (!userId) {
      showSnackbar('Invalid user ID', 'error');
      return;
    }
    try {
      console.log('Sending connection request to userId:', userId);
      await sendConnectionRequest(userId);
      showSnackbar('Connection request sent', 'success');
      loadAlumni();
    } catch (error: any) {
      console.error('Connection error:', error.response?.data);
      const errorMsg = error.response?.data?.message || error.response?.data || 'Failed to send connection request';
      showSnackbar(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg), 'error');
    }
  };

  if (loading) return <Loader />;

  const approvedAlumni = alumni.filter(a => a.profileVisibleToPublic);
  const pendingAlumni = alumni.filter(a => !a.profileVisibleToPublic);
  const displayAlumni = tab === 0 ? approvedAlumni : pendingAlumni;

  if (loading) return <Loader />;

  return (
    <Box sx={{ p: 3, background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)', minHeight: '100vh' }}>
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" sx={{ fontWeight: 700, color: '#fff', mb: 1, textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
          Alumni Directory
        </Typography>
        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>
          Connect with our talented alumni community
        </Typography>
      </Box>

      {(role === 'Faculty' || role === 'Admin') && (
        <Tabs 
          value={tab} 
          onChange={(_, v) => setTab(v)} 
          sx={{ 
            mb: 3,
            '& .MuiTab-root': { color: 'rgba(255,255,255,0.7)', fontWeight: 600 },
            '& .Mui-selected': { color: '#fff' },
            '& .MuiTabs-indicator': { backgroundColor: '#667eea', height: 3 }
          }}
        >
          <Tab label={`Approved (${approvedAlumni.length})`} />
          <Tab label={`Pending Approval (${pendingAlumni.length})`} />
        </Tabs>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {displayAlumni.map((person) => (
          <Box
            key={person.id}
            sx={{
              background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
              borderRadius: 3,
              border: '1px solid rgba(102, 126, 234, 0.2)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              transition: 'all 0.3s ease',
              overflow: 'hidden',
              '&:hover': {
                transform: 'translateX(8px)',
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)',
                border: '1px solid rgba(102, 126, 234, 0.6)'
              }
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', p: 3, gap: 3, position: 'relative' }}>
              <Box
                sx={{
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: -3,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '50%',
                    zIndex: 0
                  }
                }}
              >
                <Avatar
                  src={person.alumniProfileImage?.startsWith('http') ? person.alumniProfileImage : person.alumniProfileImage ? `https://localhost:7206${person.alumniProfileImage}` : undefined}
                  sx={{
                    width: 80,
                    height: 80,
                    position: 'relative',
                    zIndex: 1,
                    border: '3px solid #1e1e30',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.4)'
                  }}
                >
                  {person.fullName?.charAt(0)}
                </Avatar>
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
                  <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                    {person.fullName}
                  </Typography>
                  {!person.profileVisibleToPublic && (
                    <Chip
                      label="Pending Approval"
                      size="small"
                      sx={{
                        background: 'rgba(255,152,0,0.2)',
                        color: '#FF9800',
                        border: '1px solid rgba(255,152,0,0.4)',
                        fontWeight: 600
                      }}
                    />
                  )}
                  <Chip
                    label={person.graduationYear}
                    size="small"
                    sx={{
                      background: 'rgba(102, 126, 234, 0.2)',
                      color: '#667eea',
                      border: '1px solid rgba(102, 126, 234, 0.3)',
                      fontWeight: 600
                    }}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <School sx={{ fontSize: 18, color: '#667eea' }} />
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                      {person.department}
                    </Typography>
                  </Box>
                  {person.location && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOn sx={{ fontSize: 18, color: '#764ba2' }} />
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                        {person.location}
                      </Typography>
                    </Box>
                  )}
                </Box>

                {person.bio && (
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mb: 2, maxWidth: '600px' }}>
                    {person.bio.length > 120 ? `${person.bio.substring(0, 120)}...` : person.bio}
                  </Typography>
                )}
              </Box>

              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
                {tab === 1 && (role === 'Faculty' || role === 'Admin') ? (
                  <Button
                    variant="contained"
                    onClick={() => handleViewDetails(person)}
                    sx={{
                      background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                      fontWeight: 600,
                      px: 3,
                      boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                    }}
                  >
                    Review Profile
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outlined"
                      onClick={() => handleViewDetails(person)}
                      sx={{
                        borderColor: 'rgba(102, 126, 234, 0.5)',
                        color: '#667eea',
                        fontWeight: 600,
                        '&:hover': {
                          borderColor: '#667eea',
                          background: 'rgba(102, 126, 234, 0.1)'
                        }
                      }}
                    >
                      View Profile
                    </Button>
                    {person.userId !== currentUserId && (
                      <>
                        {connectedUserIds.has(person.userId) ? (
                          <Button
                            variant="contained"
                            onClick={() => navigate(`/messages/${person.userId}`)}
                            sx={{
                              background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                              fontWeight: 600,
                              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                            }}
                          >
                            Message
                          </Button>
                        ) : sentRequestUserIds.has(person.userId) ? (
                          <Button
                            variant="outlined"
                            disabled
                            sx={{
                              borderColor: 'rgba(255,152,0,0.5)',
                              color: '#FF9800',
                              background: 'rgba(255,152,0,0.1)'
                            }}
                          >
                            Request Sent
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            onClick={() => handleConnect(person.userId)}
                            sx={{
                              background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                              fontWeight: 600,
                              boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)'
                            }}
                          >
                            Connect
                          </Button>
                        )}
                      </>
                    )}
                    {person.linkedInUrl && (
                      <Button
                        variant="outlined"
                        startIcon={<LinkedIn />}
                        href={person.linkedInUrl}
                        target="_blank"
                        sx={{
                          borderColor: 'rgba(0, 119, 181, 0.5)',
                          color: '#0077b5',
                          fontWeight: 600,
                          '&:hover': {
                            borderColor: '#0077b5',
                            background: 'rgba(0, 119, 181, 0.1)'
                          }
                        }}
                      >
                        LinkedIn
                      </Button>
                    )}
                  </>
                )}
              </Box>
            </Box>
          </Box>
        ))}
      </Box>

      {displayAlumni.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Card sx={{ p: 6, background: 'rgba(30, 30, 48, 0.6)', border: '1px solid rgba(102, 126, 234, 0.2)' }}>
            <School sx={{ fontSize: 80, color: 'rgba(102, 126, 234, 0.3)', mb: 2 }} />
            <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.7)' }}>
              {tab === 0 ? 'No approved alumni profiles found' : 'No pending alumni profiles'}
            </Typography>
          </Card>
        </Box>
      )}

      <Dialog open={detailDialog.open} onClose={() => setDetailDialog({ open: false, profile: null, educations: [], employments: [] })} maxWidth="md" fullWidth>
        <DialogTitle>{detailDialog.profile?.profileVisibleToPublic ? 'Alumni Profile Details' : 'Alumni Profile Review'}</DialogTitle>
        <DialogContent>
          {detailDialog.profile && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar src={detailDialog.profile.alumniProfileImage?.startsWith('http') ? detailDialog.profile.alumniProfileImage : detailDialog.profile.alumniProfileImage ? `https://localhost:7206${detailDialog.profile.alumniProfileImage}` : undefined} sx={{ width: 80, height: 80 }}>{detailDialog.profile.fullName?.charAt(0)}</Avatar>
                <Box>
                  <Typography variant="h5">{detailDialog.profile.fullName}</Typography>
                  {!detailDialog.profile.profileVisibleToPublic && <Chip label="Pending Approval" color="warning" size="small" sx={{ mt: 1 }} />}
                  {detailDialog.profile.profileVisibleToPublic && <Chip label="Approved" color="success" size="small" sx={{ mt: 1 }} />}
                </Box>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}><Typography variant="subtitle2" color="textSecondary">Department</Typography><Typography>{detailDialog.profile.department}</Typography></Grid>
                <Grid item xs={6}><Typography variant="subtitle2" color="textSecondary">Graduation Year</Typography><Typography>{detailDialog.profile.graduationYear}</Typography></Grid>
                <Grid item xs={6}><Typography variant="subtitle2" color="textSecondary">College</Typography><Typography>{detailDialog.profile.collegeName}</Typography></Grid>
                {detailDialog.profile.phone && <Grid item xs={6}><Typography variant="subtitle2" color="textSecondary">Phone</Typography><Typography>{detailDialog.profile.phone}</Typography></Grid>}
                {detailDialog.profile.gender && <Grid item xs={6}><Typography variant="subtitle2" color="textSecondary">Gender</Typography><Typography>{detailDialog.profile.gender}</Typography></Grid>}
                {detailDialog.profile.location && <Grid item xs={6}><Typography variant="subtitle2" color="textSecondary">Location</Typography><Typography>{detailDialog.profile.location}</Typography></Grid>}
              </Grid>
              {detailDialog.profile.bio && <Box sx={{ mb: 2 }}><Typography variant="subtitle2" color="textSecondary">Bio</Typography><Typography>{detailDialog.profile.bio}</Typography></Box>}
              {detailDialog.profile.linkedInUrl && <Box sx={{ mb: 2 }}><Button variant="outlined" size="small" startIcon={<LinkedIn />} href={detailDialog.profile.linkedInUrl} target="_blank">LinkedIn Profile</Button></Box>}
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}><School />Education</Typography>
              {detailDialog.educations.length === 0 ? (
                <Card sx={{ p: 3, mb: 2, textAlign: 'center', background: 'rgba(102,126,234,0.03)' }}>
                  <School sx={{ fontSize: 40, color: '#667eea', opacity: 0.3, mb: 1 }} />
                  <Typography variant="body2" color="textSecondary">No education records found</Typography>
                </Card>
              ) : (
                <Box sx={{ mb: 2 }}>
                  {detailDialog.educations.map(edu => (
                    <Card key={edu.id} sx={{ p: 2.5, mb: 1.5, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                      <Typography variant="subtitle1" fontWeight="600">{edu.degree}</Typography>
                      <Typography variant="body2" color="textSecondary" gutterBottom>{edu.institution}</Typography>
                      <Chip label={`${edu.startYear} - ${edu.endYear || 'Present'}`} size="small" sx={{ background: '#667eea15', color: '#667eea', fontWeight: 'bold' }} />
                    </Card>
                  ))}
                </Box>
              )}
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}><Work />Employment</Typography>
              {detailDialog.employments.length === 0 ? (
                <Card sx={{ p: 3, textAlign: 'center', background: 'rgba(33,150,243,0.03)' }}>
                  <Work sx={{ fontSize: 40, color: '#2196F3', opacity: 0.3, mb: 1 }} />
                  <Typography variant="body2" color="textSecondary">No employment records found</Typography>
                </Card>
              ) : (
                <Box>
                  {detailDialog.employments.map(emp => (
                    <Card key={emp.id} sx={{ p: 2.5, mb: 1.5, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography variant="subtitle1" fontWeight="600">{emp.title}</Typography>
                        {emp.isCurrent && <Chip label="Current" color="success" size="small" />}
                      </Box>
                      <Typography variant="body2" color="textSecondary" gutterBottom>{emp.company}</Typography>
                      <Chip label={`${emp.startDate ? new Date(emp.startDate).toLocaleDateString() : 'N/A'} - ${emp.isCurrent ? 'Present' : emp.endDate ? new Date(emp.endDate).toLocaleDateString() : 'N/A'}`} size="small" sx={{ background: '#2196F315', color: '#2196F3', fontWeight: 'bold' }} />
                    </Card>
                  ))}
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialog({ open: false, profile: null, educations: [], employments: [] })}>Close</Button>
          {!detailDialog.profile?.profileVisibleToPublic && (role === 'Faculty' || role === 'Admin') && (
            <>
              <Button variant="contained" color="error" startIcon={<Cancel />} onClick={() => detailDialog.profile && handleReject(detailDialog.profile.id)}>Reject</Button>
              <Button variant="contained" color="success" startIcon={<CheckCircle />} onClick={() => detailDialog.profile && handleApprove(detailDialog.profile.id)}>Approve</Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
