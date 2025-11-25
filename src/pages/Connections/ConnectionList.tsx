import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Card, Avatar, Button, Tabs, Tab, IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText, Badge } from '@mui/material';
import { Message, PersonRemove, Check, Close, Add, PersonAdd, Phone, Email, Person } from '@mui/icons-material';
import { getAcceptedConnections, getPendingRequests, getSentRequests, respondToRequest, removeConnection, sendConnectionRequest, getConnectionStatus } from '../../api/connection.api';
import { getMyMessages } from '../../api/message.api';
import type { Connection } from '../../types/Connection';
import type { UserProfileDto } from '../../types/User';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';
import { jwtDecode } from 'jwt-decode';
import { tokenstore } from '../../auth/tokenstore';

export function ConnectionList() {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [pendingRequests, setPendingRequests] = useState<Connection[]>([]);
  const [sentRequests, setSentRequests] = useState<Connection[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [showAddUsers, setShowAddUsers] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; connectionId: string; userName: string }>({ open: false, connectionId: '', userName: '' });
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const token = tokenstore.get();
      let userId = '';
      if (token) {
        const decoded: any = jwtDecode(token);
        userId = decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
        setCurrentUserId(userId);
      }

      console.log('Current user ID:', userId);

      // Load accepted connections
      let myConnections: Connection[] = [];
      try {
        myConnections = await getAcceptedConnections();
        console.log('Accepted connections:', myConnections);
      } catch (error: any) {
        console.error('Failed to load connections:', error.response?.data);
      }

      // Get pending requests (received)
      let pending: Connection[] = [];
      try {
        pending = await getPendingRequests();
        console.log('Received requests:', pending);
      } catch (error: any) {
        console.error('Failed to load pending requests:', error.response?.data);
      }

      // Get sent requests
      let sent: Connection[] = [];
      try {
        sent = await getSentRequests();
        console.log('Sent requests:', sent);
      } catch (error: any) {
        console.error('Failed to load sent requests:', error.response?.data);
      }

      // Load all users from backend
      try {
        const response = await fetch('https://localhost:7206/api/User', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const users = await response.json();
        console.log('All users:', users);
        
        // Get all connection-related user IDs (connected + pending)
        const allConnectionUserIds = [...myConnections, ...pending, ...sent].map(c => 
          c.requesterId === userId ? c.receiverId : c.requesterId
        );
        console.log('All connection user IDs:', allConnectionUserIds);
        
        const filteredUsers = users.filter((u: any) => u.id !== userId && !allConnectionUserIds.includes(u.id));
        console.log('Filtered users to show:', filteredUsers);
        setAllUsers(filteredUsers);
      } catch (error: any) {
        console.error('Failed to load users:', error);
      }

      // Set connections
      setConnections(myConnections);
      setPendingRequests(pending);
      setSentRequests(sent);

      // Load unread message counts
      try {
        const messages = await getMyMessages();
        const unreadByUser: Record<string, number> = {};
        messages.forEach((msg: any) => {
          if (!msg.isRead && msg.receiverId === userId) {
            unreadByUser[msg.senderId] = (unreadByUser[msg.senderId] || 0) + 1;
          }
        });
        setUnreadCounts(unreadByUser);
      } catch (error) {
        console.error('Failed to load messages:', error);
      }
    } catch (error: any) {
      console.error('Error in loadData:', error);
      showSnackbar('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: string) => {
    try {
      await respondToRequest(id, true);
      showSnackbar('Connection accepted', 'success');
      loadData();
    } catch (error) {
      showSnackbar('Failed to accept connection', 'error');
    }
  };

  const handleReject = async (id: string) => {
    try {
      await respondToRequest(id, false);
      showSnackbar('Connection rejected', 'success');
      loadData();
    } catch (error) {
      showSnackbar('Failed to reject connection', 'error');
    }
  };

  const handleRemove = async () => {
    try {
      await removeConnection(deleteDialog.connectionId);
      showSnackbar('Connection removed', 'success');
      setDeleteDialog({ open: false, connectionId: '', userName: '' });
      loadData();
    } catch (error) {
      showSnackbar('Failed to remove connection', 'error');
    }
  };

  const handleSendRequest = async (receiverId: string) => {
    try {
      console.log('Sending connection request to:', receiverId);
      const result = await sendConnectionRequest(receiverId);
      console.log('Connection request result:', result);
      showSnackbar('Connection request sent', 'success');
      setShowAddUsers(false);
      loadData();
    } catch (error: any) {
      console.error('Failed to send request:', error.response?.data);
      showSnackbar(error.response?.data || 'Failed to send request', 'error');
    }
  };

  if (loading) return <Loader />;

  const acceptedConnections = connections.filter(c => c.status === 'Accepted');

  return (
    <Box sx={{ p: 3, position: 'relative', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, color: '#fff', mb: 1, textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
            Connections
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Manage your professional network
          </Typography>
        </Box>
        {!showAddUsers && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setShowAddUsers(true)}
            sx={{ background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)', fontWeight: 600, px: 3, py: 1.5 }}
          >
            Add Connection
          </Button>
        )}
      </Box>

      {showAddUsers ? (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ color: '#fff', fontWeight: 600 }}>Find People to Connect</Typography>
            <Button 
              variant="outlined" 
              onClick={() => setShowAddUsers(false)}
              sx={{ borderColor: '#667eea', color: '#667eea', fontWeight: 600, '&:hover': { borderColor: '#764ba2', background: 'rgba(102, 126, 234, 0.1)' } }}
            >
              Back
            </Button>
          </Box>
          {allUsers.length === 0 ? (
            <Card sx={{ p: 6, textAlign: 'center', background: 'rgba(30, 30, 48, 0.6)', border: '1px solid rgba(102, 126, 234, 0.2)' }}>
              <Person sx={{ fontSize: 80, color: 'rgba(102, 126, 234, 0.3)', mb: 2 }} />
              <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>No users available to connect</Typography>
            </Card>
          ) : (
            <Box sx={{ display: 'grid', gap: 2 }}>
              {allUsers.map((user) => {
                const imageUrl = user.profileImageUrl?.startsWith('http')
                  ? user.profileImageUrl
                  : user.profileImageUrl ? `https://localhost:7206${user.profileImageUrl}` : null;

                return (
                  <Card key={user.id} sx={{ 
                    p: 3, 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                    border: '1px solid rgba(102, 126, 234, 0.2)',
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateX(8px)',
                      boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
                      border: '1px solid rgba(102, 126, 234, 0.5)'
                    }
                  }}>
                    <Avatar src={imageUrl || undefined} sx={{ width: 70, height: 70, border: '3px solid rgba(102, 126, 234, 0.3)' }}>
                      {user.fullName?.charAt(0)}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 0.5 }}>{user.fullName}</Typography>
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>{user.email}</Typography>
                      <Chip label={user.roleName} size="small" sx={{ background: 'rgba(102, 126, 234, 0.2)', color: '#667eea', fontWeight: 600 }} />
                    </Box>
                    <Button
                      variant="contained"
                      startIcon={<PersonAdd />}
                      onClick={() => handleSendRequest(user.id)}
                      sx={{ background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)', fontWeight: 600 }}
                    >
                      Send Request
                    </Button>
                  </Card>
                );
              })}
            </Box>
          )}
        </Box>
      ) : (
        <>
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
            <Tab label={`My Connections (${acceptedConnections.length})`} />
            <Tab label={`Received Requests (${pendingRequests.length})`} />
            <Tab label={`Sent Requests (${sentRequests.length})`} />
          </Tabs>

      {tab === 0 && (
        <Box>
          {acceptedConnections.length === 0 ? (
            <Card sx={{ p: 6, textAlign: 'center', background: 'rgba(30, 30, 48, 0.6)', border: '1px solid rgba(102, 126, 234, 0.2)' }}>
              <Person sx={{ fontSize: 80, color: 'rgba(102, 126, 234, 0.3)', mb: 2 }} />
              <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>No connections yet</Typography>
            </Card>
          ) : (
            <Box sx={{ display: 'grid', gap: 2 }}>
              {acceptedConnections.map((conn) => {
                const otherUser = conn.requesterId === currentUserId ? conn.receiver : conn.requester;
                const imageUrl = otherUser?.profileImageUrl?.startsWith('http')
                  ? otherUser.profileImageUrl
                  : otherUser?.profileImageUrl ? `https://localhost:7206${otherUser.profileImageUrl}` : null;
                const unreadCount = unreadCounts[otherUser?.id] || 0;

                return (
                  <Card key={conn.id} sx={{ 
                    p: 3, 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                    border: '1px solid rgba(102, 126, 234, 0.2)',
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateX(8px)',
                      boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
                      border: '1px solid rgba(102, 126, 234, 0.5)'
                    }
                  }}>
                    <Badge badgeContent={unreadCount} color="error" sx={{ '& .MuiBadge-badge': { fontWeight: 600 } }}>
                      <Avatar src={imageUrl || undefined} sx={{ width: 70, height: 70, border: '3px solid rgba(102, 126, 234, 0.3)' }}>
                        {otherUser?.fullName?.charAt(0)}
                      </Avatar>
                    </Badge>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 0.5 }}>{otherUser?.fullName}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Email sx={{ fontSize: 16, color: '#667eea' }} />
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>{otherUser?.email}</Typography>
                      </Box>
                      {otherUser?.phoneNumber && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Phone sx={{ fontSize: 16, color: '#764ba2' }} />
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>{otherUser?.phoneNumber}</Typography>
                        </Box>
                      )}
                      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                        <Chip 
                          label="Connected" 
                          size="small" 
                          sx={{ background: 'rgba(76, 175, 80, 0.2)', color: '#4caf50', fontWeight: 600 }} 
                        />
                        <Chip 
                          label={new Date(conn.createdAt).toLocaleDateString()} 
                          size="small" 
                          sx={{ background: 'rgba(102, 126, 234, 0.2)', color: '#667eea', fontWeight: 600 }} 
                        />
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        variant="contained"
                        startIcon={<Message />}
                        onClick={() => navigate(`/messages/${otherUser?.id}`)}
                        sx={{ background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)', fontWeight: 600 }}
                      >
                        Message
                      </Button>
                      <IconButton 
                        sx={{ color: '#f44336', '&:hover': { background: 'rgba(244, 67, 54, 0.1)' } }} 
                        onClick={() => setDeleteDialog({ open: true, connectionId: conn.id, userName: otherUser?.fullName || 'this user' })}
                      >
                        <PersonRemove />
                      </IconButton>
                    </Box>
                  </Card>
                );
              })}
            </Box>
          )}
        </Box>
      )}

      {tab === 1 && (
        <Box>
          {pendingRequests.length === 0 ? (
            <Card sx={{ p: 6, textAlign: 'center', background: 'rgba(30, 30, 48, 0.6)', border: '1px solid rgba(102, 126, 234, 0.2)' }}>
              <PersonAdd sx={{ fontSize: 80, color: 'rgba(102, 126, 234, 0.3)', mb: 2 }} />
              <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>No pending requests</Typography>
            </Card>
          ) : (
            <Box sx={{ display: 'grid', gap: 2 }}>
              {pendingRequests.map((req) => {
                const requester = req.requester;
                const imageUrl = requester?.profileImageUrl?.startsWith('http')
                  ? requester.profileImageUrl
                  : requester?.profileImageUrl ? `https://localhost:7206${requester.profileImageUrl}` : null;

                return (
                  <Card key={req.id} sx={{ 
                    p: 3, 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                    border: '1px solid rgba(255, 152, 0, 0.3)',
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateX(8px)',
                      boxShadow: '0 8px 32px rgba(255, 152, 0, 0.3)',
                      border: '1px solid rgba(255, 152, 0, 0.5)'
                    }
                  }}>
                    <Avatar src={imageUrl || undefined} sx={{ width: 70, height: 70, border: '3px solid rgba(255, 152, 0, 0.3)' }}>
                      {requester?.fullName?.charAt(0)}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 0.5 }}>{requester?.fullName}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Email sx={{ fontSize: 16, color: '#667eea' }} />
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>{requester?.email}</Typography>
                      </Box>
                      {requester?.phoneNumber && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Phone sx={{ fontSize: 16, color: '#764ba2' }} />
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>{requester?.phoneNumber}</Typography>
                        </Box>
                      )}
                      <Chip label="Pending Request" size="small" sx={{ mt: 1, background: 'rgba(255, 152, 0, 0.2)', color: '#ff9800', fontWeight: 600 }} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        variant="contained"
                        startIcon={<Check />}
                        onClick={() => handleAccept(req.id)}
                        sx={{ background: 'linear-gradient(45deg, #4caf50 30%, #66bb6a 90%)', fontWeight: 600 }}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<Close />}
                        onClick={() => handleReject(req.id)}
                        sx={{ borderColor: '#f44336', color: '#f44336', '&:hover': { borderColor: '#d32f2f', background: 'rgba(244, 67, 54, 0.1)' } }}
                      >
                        Reject
                      </Button>
                    </Box>
                  </Card>
                );
              })}
            </Box>
          )}
        </Box>
      )}

      {tab === 2 && (
        <Box>
          {sentRequests.length === 0 ? (
            <Card sx={{ p: 6, textAlign: 'center', background: 'rgba(30, 30, 48, 0.6)', border: '1px solid rgba(102, 126, 234, 0.2)' }}>
              <PersonAdd sx={{ fontSize: 80, color: 'rgba(102, 126, 234, 0.3)', mb: 2 }} />
              <Typography sx={{ color: 'rgba(255,255,255,0.7)' }}>No sent requests</Typography>
            </Card>
          ) : (
            <Box sx={{ display: 'grid', gap: 2 }}>
              {sentRequests.map((req) => {
                const receiver = req.receiver;
                const imageUrl = receiver?.profileImageUrl?.startsWith('http')
                  ? receiver.profileImageUrl
                  : receiver?.profileImageUrl ? `https://localhost:7206${receiver.profileImageUrl}` : null;

                return (
                  <Card key={req.id} sx={{ 
                    p: 3, 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                    border: '1px solid rgba(102, 126, 234, 0.2)',
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateX(8px)',
                      boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
                      border: '1px solid rgba(102, 126, 234, 0.5)'
                    }
                  }}>
                    <Avatar src={imageUrl || undefined} sx={{ width: 70, height: 70, border: '3px solid rgba(102, 126, 234, 0.3)' }}>
                      {receiver?.fullName?.charAt(0)}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 0.5 }}>{receiver?.fullName}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Email sx={{ fontSize: 16, color: '#667eea' }} />
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>{receiver?.email}</Typography>
                      </Box>
                      {receiver?.phoneNumber && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Phone sx={{ fontSize: 16, color: '#764ba2' }} />
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>{receiver?.phoneNumber}</Typography>
                        </Box>
                      )}
                      <Chip label="Awaiting Response" size="small" sx={{ mt: 1, background: 'rgba(255, 152, 0, 0.2)', color: '#ff9800', fontWeight: 600 }} />
                    </Box>
                    <Button
                      variant="outlined"
                      onClick={() => setDeleteDialog({ open: true, connectionId: req.id, userName: receiver?.fullName || 'this user' })}
                      sx={{ borderColor: '#f44336', color: '#f44336', fontWeight: 600, '&:hover': { borderColor: '#d32f2f', background: 'rgba(244, 67, 54, 0.1)' } }}
                    >
                      Cancel Request
                    </Button>
                  </Card>
                );
              })}
            </Box>
          )}
        </Box>
      )}
        </>
      )}

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, connectionId: '', userName: '' })}>
        <DialogTitle>Remove Connection</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to remove your connection with {deleteDialog.userName}? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, connectionId: '', userName: '' })}>Cancel</Button>
          <Button onClick={handleRemove} color="error" variant="contained">Remove</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
