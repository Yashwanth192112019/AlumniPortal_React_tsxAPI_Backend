import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Button, Grid, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Tabs, Tab, List, ListItem, ListItemText, Avatar } from '@mui/material';
import { CalendarToday, CheckCircle, Cancel, Delete, People } from '@mui/icons-material';
import { getEvents, approveEvent, deleteEventById } from '../../api/events.api';
import { registerForEvent, getRegistrationsByEvent, cancelRegistration } from '../../api/eventRegistration.api';
import type { EventDto } from '../../types/Event';
import type { EventRegistrationDto } from '../../types/EventRegistration';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';
import { tokenstore } from '../../auth/tokenstore';
import { jwtDecode } from 'jwt-decode';

export function EventList() {
  const [events, setEvents] = useState<EventDto[]>([]);
  const [myRegistrations, setMyRegistrations] = useState<any[]>([]);
  const [myEvents, setMyEvents] = useState<EventDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; event: EventDto | null }>({ open: false, event: null });
  const [registerDialog, setRegisterDialog] = useState<{ open: boolean; event: EventDto | null }>({ open: false, event: null });
  const [registrationsDialog, setRegistrationsDialog] = useState<{ open: boolean; event: EventDto | null; registrations: EventRegistrationDto[] }>({ open: false, event: null, registrations: [] });
  const [rejectionReason, setRejectionReason] = useState('');
  const { showSnackbar } = useSnackbar();
  const role = tokenstore.getrole();
  const userId = getUserId();

  function getUserId() {
    const token = tokenstore.get();
    if (!token) return '';
    const decoded: any = jwtDecode(token);
    return decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
  }

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    const myRegsTab = (role === 'Faculty' || role === 'Admin') ? 2 : 1;
    if (tab === myRegsTab && events.length > 0 && myRegistrations.length === 0) {
      loadMyRegistrations();
    }
  }, [tab, events]);

  const loadEvents = async () => {
    try {
      const data = await getEvents();
      setEvents(data);
      setMyEvents(data.filter(e => e.createdByUserId === userId));
    } catch (error) {
      showSnackbar('Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyRegistrations = async () => {
    try {
      const token = tokenstore.get();
      if (!token) return;
      
      const decoded: any = jwtDecode(token);
      const userId = decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
      
      // Fetch all registrations in parallel
      const registrationPromises = events.map(event => 
        getRegistrationsByEvent(event.id).catch(() => [])
      );
      
      const allRegsArrays = await Promise.all(registrationPromises);
      const allRegs = allRegsArrays.flat();
      const myRegs = allRegs.filter((r: any) => r.userId === userId);
      
      setMyRegistrations(myRegs);
    } catch (error) {
      console.error('Failed to load registrations:', error);
    }
  };

  const handleApprove = async (event: EventDto) => {
    try {
      await approveEvent(event.id, event);
      showSnackbar('Event approved successfully', 'success');
      loadEvents();
    } catch (error: any) {
      console.error('Approve error:', error.response?.data);
      showSnackbar('Failed to approve event', 'error');
    }
  };

  const handleRegisterClick = (event: EventDto) => {
    const token = tokenstore.get();
    if (!token) return;
    
    const decoded: any = jwtDecode(token);
    const userId = decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    
    if (userId === event.createdByUserId) {
      showSnackbar('You cannot register for your own event', 'error');
      return;
    }
    
    setRegisterDialog({ open: true, event });
  };

  const handleRegisterConfirm = async () => {
    if (!registerDialog.event) return;
    try {
      await registerForEvent(registerDialog.event.id);
      showSnackbar('Registered successfully', 'success');
      setRegisterDialog({ open: false, event: null });
      loadMyRegistrations();
    } catch (error: any) {
      console.error('Registration error:', error.response?.data);
      showSnackbar(error.response?.data?.message || 'Failed to register', 'error');
    }
  };

  const handleReject = async () => {
    if (!rejectDialog.event) return;
    try {
      await deleteEventById(rejectDialog.event.id);
      showSnackbar('Event rejected and deleted', 'success');
      setRejectDialog({ open: false, event: null });
      setRejectionReason('');
      loadEvents();
    } catch (error) {
      console.error('Reject error:', error);
      showSnackbar('Failed to reject event', 'error');
    }
  };

  const handleCancelRegistration = async (eventId: number) => {
    if (!confirm('Cancel your registration for this event?')) return;
    try {
      await cancelRegistration(eventId, userId);
      showSnackbar('Registration cancelled', 'success');
      loadMyRegistrations();
    } catch (error) {
      showSnackbar('Failed to cancel registration', 'error');
    }
  };

  const handleDeleteEvent = async (eventId: number) => {
    if (!confirm('Delete this event? This action cannot be undone.')) return;
    try {
      await deleteEventById(eventId);
      showSnackbar('Event deleted successfully', 'success');
      loadEvents();
    } catch (error) {
      showSnackbar('Failed to delete event', 'error');
    }
  };

  const handleViewRegistrations = async (event: EventDto) => {
    try {
      const regs = await getRegistrationsByEvent(event.id);
      setRegistrationsDialog({ open: true, event, registrations: regs });
    } catch (error) {
      showSnackbar('Failed to load registrations', 'error');
    }
  };

  if (loading) return <Loader />;

  return (
    <Box sx={{ p: 3, minHeight: '100vh', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, color: '#fff', mb: 1, textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>Events</Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>Discover and join upcoming events</Typography>
        </Box>
        {(role === 'Admin' || role === 'Faculty' || role === 'Alumni') && (
          <Button
            variant="contained"
            href="/events/create"
            sx={{ background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)', fontWeight: 600, px: 3, py: 1.5 }}
          >
            Create Event
          </Button>
        )}
      </Box>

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
        <Tab label="All Events" />
        {(role === 'Faculty' || role === 'Admin') && <Tab label={`Pending Events (${events.filter(e => !e.isApproved).length})`} />}
        <Tab label={`My Registrations (${myRegistrations.length})`} />
        <Tab label={`My Events (${myEvents.length})`} />
      </Tabs>

      {tab === 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {events.filter(e => e.isApproved).map((event) => (
            <Box
              key={event.id}
              sx={{
                background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                borderRadius: 3,
                border: '1px solid rgba(102, 126, 234, 0.2)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                transition: 'all 0.3s ease',
                overflow: 'hidden',
                display: 'flex',
                '&:hover': {
                  transform: 'translateX(8px)',
                  boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)',
                  border: '1px solid rgba(102, 126, 234, 0.6)'
                }
              }}
            >
              {event.imageUrl && (
                <Box
                  component="img"
                  src={event.imageUrl.startsWith('http') ? event.imageUrl : `https://localhost:7206${event.imageUrl}`}
                  sx={{
                    width: 250,
                    height: 200,
                    objectFit: 'cover',
                    borderRight: '1px solid rgba(102, 126, 234, 0.2)'
                  }}
                />
              )}
              <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, mb: 1, textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                      {event.title}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <CalendarToday sx={{ fontSize: 18, color: '#667eea' }} />
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                        {new Date(event.startsAt).toLocaleDateString()} - {new Date(event.endsAt).toLocaleDateString()}
                      </Typography>
                      <Chip
                        label="Active"
                        size="small"
                        sx={{
                          ml: 1,
                          background: 'rgba(76, 175, 80, 0.2)',
                          color: '#4caf50',
                          border: '1px solid rgba(76, 175, 80, 0.3)',
                          fontWeight: 600
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 3, flex: 1 }}>
                  {event.description}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                  {(role === 'Admin' || role === 'Faculty') && !event.isApproved && (
                    <>
                      <Button
                        variant="contained"
                        startIcon={<CheckCircle />}
                        onClick={() => handleApprove(event)}
                        sx={{
                          background: 'linear-gradient(45deg, #4caf50 30%, #66bb6a 90%)',
                          fontWeight: 600,
                          boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)'
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={<Cancel />}
                        onClick={() => setRejectDialog({ open: true, event })}
                        sx={{
                          background: 'linear-gradient(45deg, #f44336 30%, #e57373 90%)',
                          fontWeight: 600,
                          boxShadow: '0 4px 12px rgba(244, 67, 54, 0.3)'
                        }}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {event.createdByUserId !== userId && (
                    myRegistrations.some(r => r.eventId === event.id) ? (
                      <Button
                        variant="outlined"
                        disabled
                        sx={{
                          borderColor: 'rgba(76, 175, 80, 0.5)',
                          color: '#4caf50',
                          background: 'rgba(76, 175, 80, 0.1)',
                          fontWeight: 600
                        }}
                      >
                        ✓ Registered
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        disabled={!event.isApproved}
                        onClick={() => handleRegisterClick(event)}
                        sx={{
                          background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                          fontWeight: 600,
                          boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                        }}
                      >
                        {event.isApproved ? 'Register Now' : 'Pending Approval'}
                      </Button>
                    )
                  )}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {(role === 'Faculty' || role === 'Admin') && tab === 1 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {events.filter(e => !e.isApproved).map((event) => (
            <Box
              key={event.id}
              sx={{
                background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                borderRadius: 3,
                border: '1px solid rgba(255, 152, 0, 0.3)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                transition: 'all 0.3s ease',
                overflow: 'hidden',
                display: 'flex',
                '&:hover': {
                  transform: 'translateX(8px)',
                  boxShadow: '0 8px 32px rgba(255, 152, 0, 0.4)',
                  border: '1px solid rgba(255, 152, 0, 0.6)'
                }
              }}
            >
              {event.imageUrl && (
                <Box
                  component="img"
                  src={event.imageUrl.startsWith('http') ? event.imageUrl : `https://localhost:7206${event.imageUrl}`}
                  sx={{ width: 250, height: 200, objectFit: 'cover', borderRight: '1px solid rgba(255, 152, 0, 0.2)' }}
                />
              )}
              <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, mb: 1, textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                      {event.title}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <CalendarToday sx={{ fontSize: 18, color: '#FF9800' }} />
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                        {new Date(event.startsAt).toLocaleDateString()} - {new Date(event.endsAt).toLocaleDateString()}
                      </Typography>
                      <Chip
                        label="Pending Approval"
                        size="small"
                        sx={{
                          ml: 1,
                          background: 'rgba(255, 152, 0, 0.2)',
                          color: '#FF9800',
                          border: '1px solid rgba(255, 152, 0, 0.4)',
                          fontWeight: 600
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2, flex: 1 }}>
                  {event.description}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mb: 2 }}>
                  Created by: {event.createdByUserId === userId ? 'You' : 'Alumni User'}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <Button
                    variant="contained"
                    startIcon={<CheckCircle />}
                    onClick={() => handleApprove(event)}
                    sx={{
                      background: 'linear-gradient(45deg, #4caf50 30%, #66bb6a 90%)',
                      fontWeight: 600,
                      boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)'
                    }}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Cancel />}
                    onClick={() => setRejectDialog({ open: true, event })}
                    sx={{
                      background: 'linear-gradient(45deg, #f44336 30%, #e57373 90%)',
                      fontWeight: 600,
                      boxShadow: '0 4px 12px rgba(244, 67, 54, 0.3)'
                    }}
                  >
                    Reject
                  </Button>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {((role === 'Faculty' || role === 'Admin') ? tab === 2 : tab === 1) && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {myRegistrations.map((reg) => {
            const event = events.find(e => e.id === reg.eventId);
            if (!event) return null;
            return (
              <Box
                key={reg.id}
                sx={{
                  background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                  borderRadius: 3,
                  border: '1px solid rgba(76, 175, 80, 0.3)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                  transition: 'all 0.3s ease',
                  overflow: 'hidden',
                  display: 'flex',
                  '&:hover': {
                    transform: 'translateX(8px)',
                    boxShadow: '0 8px 32px rgba(76, 175, 80, 0.4)',
                    border: '1px solid rgba(76, 175, 80, 0.6)'
                  }
                }}
              >
                {event.imageUrl && (
                  <Box
                    component="img"
                    src={event.imageUrl.startsWith('http') ? event.imageUrl : `https://localhost:7206${event.imageUrl}`}
                    sx={{ width: 250, height: 200, objectFit: 'cover', borderRight: '1px solid rgba(76, 175, 80, 0.2)' }}
                  />
                )}
                <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, mb: 2, textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                    {event.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2, flex: 1 }}>
                    {event.description}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <CalendarToday sx={{ fontSize: 18, color: '#4caf50' }} />
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                      {new Date(event.startsAt).toLocaleDateString()}
                    </Typography>
                    <Chip
                      label="✓ Registered"
                      size="small"
                      sx={{
                        ml: 1,
                        background: 'rgba(76, 175, 80, 0.2)',
                        color: '#4caf50',
                        border: '1px solid rgba(76, 175, 80, 0.3)',
                        fontWeight: 600
                      }}
                    />
                  </Box>
                  <Button
                    variant="outlined"
                    startIcon={<Cancel />}
                    onClick={() => handleCancelRegistration(event.id)}
                    sx={{
                      borderColor: 'rgba(244, 67, 54, 0.5)',
                      color: '#f44336',
                      fontWeight: 600,
                      alignSelf: 'flex-start',
                      '&:hover': {
                        borderColor: '#f44336',
                        background: 'rgba(244, 67, 54, 0.1)'
                      }
                    }}
                  >
                    Cancel Registration
                  </Button>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {((role === 'Faculty' || role === 'Admin') ? tab === 3 : tab === 2) && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {myEvents.map((event) => (
            <Box
              key={event.id}
              sx={{
                background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                borderRadius: 3,
                border: '1px solid rgba(102, 126, 234, 0.2)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                transition: 'all 0.3s ease',
                overflow: 'hidden',
                display: 'flex',
                '&:hover': {
                  transform: 'translateX(8px)',
                  boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)',
                  border: '1px solid rgba(102, 126, 234, 0.6)'
                }
              }}
            >
              {event.imageUrl && (
                <Box
                  component="img"
                  src={event.imageUrl.startsWith('http') ? event.imageUrl : `https://localhost:7206${event.imageUrl}`}
                  sx={{ width: 250, height: 200, objectFit: 'cover', borderRight: '1px solid rgba(102, 126, 234, 0.2)' }}
                />
              )}
              <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                    {event.title}
                  </Typography>
                  <Chip
                    label={event.isApproved ? 'Approved' : 'Pending'}
                    size="small"
                    sx={{
                      background: event.isApproved ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255, 152, 0, 0.2)',
                      color: event.isApproved ? '#4caf50' : '#FF9800',
                      border: event.isApproved ? '1px solid rgba(76, 175, 80, 0.3)' : '1px solid rgba(255, 152, 0, 0.4)',
                      fontWeight: 600
                    }}
                  />
                </Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 2, flex: 1 }}>
                  {event.description}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <CalendarToday sx={{ fontSize: 18, color: '#667eea' }} />
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                    {new Date(event.startsAt).toLocaleDateString()}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                  {event.isApproved && (
                    <Button
                      variant="outlined"
                      startIcon={<People />}
                      onClick={() => handleViewRegistrations(event)}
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
                      View Registrations
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    onClick={() => window.location.href = `/events/edit/${event.id}`}
                    sx={{
                      borderColor: 'rgba(33, 150, 243, 0.5)',
                      color: '#2196F3',
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: '#2196F3',
                        background: 'rgba(33, 150, 243, 0.1)'
                      }
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Delete />}
                    onClick={() => handleDeleteEvent(event.id)}
                    sx={{
                      borderColor: 'rgba(244, 67, 54, 0.5)',
                      color: '#f44336',
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: '#f44336',
                        background: 'rgba(244, 67, 54, 0.1)'
                      }
                    }}
                  >
                    Delete
                  </Button>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {tab === 0 && events.filter(e => e.isApproved).length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}><Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.5)' }}>No approved events found</Typography></Box>
      )}

      {(role === 'Faculty' || role === 'Admin') && tab === 1 && events.filter(e => !e.isApproved).length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}><Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.5)' }}>No pending events</Typography></Box>
      )}

      {((role === 'Faculty' || role === 'Admin') ? tab === 2 : tab === 1) && myRegistrations.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}><Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.5)' }}>No registrations yet</Typography></Box>
      )}

      {((role === 'Faculty' || role === 'Admin') ? tab === 3 : tab === 2) && myEvents.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}><Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.5)' }}>No events created yet</Typography></Box>
      )}

      <Dialog open={rejectDialog.open} onClose={() => setRejectDialog({ open: false, event: null })}>
        <DialogTitle>Reject Event</DialogTitle>
        <DialogContent>
          <TextField autoFocus margin="dense" label="Rejection Reason" fullWidth multiline rows={3} value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog({ open: false, event: null })}>Cancel</Button>
          <Button onClick={handleReject} color="error" variant="contained">Reject</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={registerDialog.open} onClose={() => setRegisterDialog({ open: false, event: null })}>
        <DialogTitle>Confirm Registration</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to register for "{registerDialog.event?.title}"?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRegisterDialog({ open: false, event: null })}>Cancel</Button>
          <Button onClick={handleRegisterConfirm} color="primary" variant="contained">Confirm</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={registrationsDialog.open} onClose={() => setRegistrationsDialog({ open: false, event: null, registrations: [] })} maxWidth="sm" fullWidth>
        <DialogTitle>Registrations for "{registrationsDialog.event?.title}"</DialogTitle>
        <DialogContent>
          {registrationsDialog.registrations.length === 0 ? (
            <Typography color="textSecondary">No registrations yet</Typography>
          ) : (
            <List>
              {registrationsDialog.registrations.map((reg) => (
                <ListItem key={reg.id}>
                  <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>{reg.user?.fullName?.charAt(0) || 'U'}</Avatar>
                  <ListItemText
                    primary={reg.user?.fullName || 'Unknown User'}
                    secondary={`${reg.user?.email || ''} • Registered: ${new Date(reg.registeredAt).toLocaleDateString()}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRegistrationsDialog({ open: false, event: null, registrations: [] })}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
} 
