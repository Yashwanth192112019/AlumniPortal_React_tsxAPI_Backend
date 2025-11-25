import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Paper, TextField, IconButton, Typography, Avatar, Menu, MenuItem, Fade, Chip, Link } from '@mui/material';
import { Send, ArrowBack, Delete, EmojiEmotions } from '@mui/icons-material';
import { getConversation, sendMessage, markAsRead, deleteMessage } from '../../api/message.api';
import type { MessageDto } from '../../types/Message';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';
import { tokenstore } from '../../auth/tokenstore';
import { jwtDecode } from 'jwt-decode';

export function ChatWindow() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedMessage, setSelectedMessage] = useState<MessageDto | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { showSnackbar } = useSnackbar();
  const currentUserId = getUserId();

  function getUserId() {
    const token = tokenstore.get();
    if (!token) return '';
    const decoded: any = jwtDecode(token);
    return decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
  }

  const renderMessageContent = (content: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = content.split(urlRegex);
    
    return parts.map((part, index) => {
      if (part.match(urlRegex)) {
        return (
          <Link
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              color: 'inherit',
              textDecoration: 'underline',
              fontWeight: 'bold',
              '&:hover': { opacity: 0.8 }
            }}
          >
            {part}
          </Link>
        );
      }
      return part;
    });
  };

  useEffect(() => {
    if (userId) {
      loadMessages();
      const interval = setInterval(loadMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
    markUnreadMessages();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    if (!userId) return;
    try {
      const data = await getConversation(userId);
      setMessages(data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const markUnreadMessages = async () => {
    const unreadMessages = messages.filter(m => m.receiverId === currentUserId && !m.isRead);
    for (const msg of unreadMessages) {
      try {
        await markAsRead(msg.id);
      } catch (error) {
        console.error('Failed to mark as read:', error);
      }
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !userId) return;
    setSending(true);
    try {
      await sendMessage({ receiverId: userId, content: newMessage });
      setNewMessage('');
      loadMessages();
    } catch (error) {
      showSnackbar('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (messageId: string) => {
    try {
      await deleteMessage(messageId);
      showSnackbar('Message deleted', 'success');
      loadMessages();
      setAnchorEl(null);
    } catch (error) {
      showSnackbar('Failed to delete message', 'error');
    }
  };

  const otherUser = messages[0]?.senderId === currentUserId ? messages[0]?.receiver : messages[0]?.sender;

  if (loading) return <Loader />;

  return (
    <Box sx={{ height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <Paper elevation={0} sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 0, background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)', borderBottom: '2px solid rgba(102, 126, 234, 0.3)' }}>
        <IconButton onClick={() => navigate('/connections')} sx={{ bgcolor: 'rgba(102, 126, 234, 0.2)', '&:hover': { bgcolor: 'rgba(102, 126, 234, 0.3)' } }}>
          <ArrowBack sx={{ color: '#667eea' }} />
        </IconButton>
        <Avatar src={otherUser?.profileImageUrl} sx={{ width: 48, height: 48, border: '3px solid #667eea', boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)' }}>
          {otherUser?.fullName?.charAt(0)}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#fff' }}>{otherUser?.fullName || 'User'}</Typography>
          <Chip label="Online" size="small" sx={{ height: 20, fontSize: '0.7rem', bgcolor: 'rgba(76, 175, 80, 0.3)', color: '#4ade80', border: '1px solid #4ade80' }} />
        </Box>
      </Paper>

      <Box sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        p: 3, 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 2, 
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(102, 126, 234, 0.05) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(118, 75, 162, 0.05) 0%, transparent 50%)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(102, 126, 234, 0.03) 2px, rgba(102, 126, 234, 0.03) 4px)',
          pointerEvents: 'none'
        }
      }}>
        {messages.map((msg, index) => {
          const isMe = msg.senderId === currentUserId;
          const showAvatar = index === 0 || messages[index - 1].senderId !== msg.senderId;
          return (
            <Fade in key={msg.id} timeout={300}>
              <Box sx={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 1, position: 'relative', zIndex: 1 }}>
                {!isMe && showAvatar && <Avatar src={msg.sender?.profileImageUrl} sx={{ width: 32, height: 32, border: '2px solid rgba(102, 126, 234, 0.5)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>{msg.sender?.fullName?.charAt(0)}</Avatar>}
                {!isMe && !showAvatar && <Box sx={{ width: 32 }} />}
                <Box sx={{ maxWidth: '65%' }}>
                  <Paper
                    elevation={isMe ? 3 : 1}
                    sx={{
                      p: 1.5,
                      background: isMe ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'linear-gradient(145deg, #2a2a40 0%, #1e1e30 100%)',
                      color: '#fff',
                      borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                      position: 'relative',
                      border: isMe ? 'none' : '1px solid rgba(102, 126, 234, 0.2)',
                      boxShadow: isMe ? '0 4px 12px rgba(102, 126, 234, 0.4)' : '0 2px 8px rgba(0,0,0,0.3)',
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'translateY(-2px)', boxShadow: isMe ? '0 6px 16px rgba(102, 126, 234, 0.5)' : '0 4px 12px rgba(102, 126, 234, 0.3)' }
                    }}
                    onContextMenu={(e) => {
                      if (isMe) {
                        e.preventDefault();
                        setSelectedMessage(msg);
                        setAnchorEl(e.currentTarget);
                      }
                    }}
                  >
                    <Typography variant="body1" sx={{ wordBreak: 'break-word', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{renderMessageContent(msg.content)}</Typography>
                    {isMe && (
                      <IconButton
                        size="small"
                        sx={{ position: 'absolute', top: 4, right: 4, color: 'rgba(255,255,255,0.7)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}
                        onClick={(e) => {
                          setSelectedMessage(msg);
                          setAnchorEl(e.currentTarget);
                        }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    )}
                  </Paper>
                  <Typography variant="caption" sx={{ px: 1.5, display: 'block', textAlign: isMe ? 'right' : 'left', color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>
                    {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Typography>
                </Box>
              </Box>
            </Fade>
          );
        })}
        <div ref={messagesEndRef} />
      </Box>

      <Paper elevation={4} sx={{ p: 2, background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)', borderTop: '2px solid rgba(102, 126, 234, 0.3)', borderRadius: 0 }}>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            multiline
            maxRows={4}
            disabled={sending}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                bgcolor: 'rgba(42, 42, 64, 0.8)',
                border: '1px solid rgba(102, 126, 234, 0.3)',
                color: '#fff',
                '&:hover': { bgcolor: 'rgba(42, 42, 64, 1)', border: '1px solid rgba(102, 126, 234, 0.5)' },
                '&.Mui-focused': { bgcolor: 'rgba(42, 42, 64, 1)', border: '1px solid #667eea' }
              },
              '& .MuiOutlinedInput-input': { color: '#fff' },
              '& .MuiOutlinedInput-input::placeholder': { color: 'rgba(255,255,255,0.5)' }
            }}
          />
          <IconButton
            onClick={handleSend}
            disabled={!newMessage.trim() || sending}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: '#fff',
              width: 48,
              height: 48,
              '&:hover': { background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)', transform: 'scale(1.05)' },
              '&:disabled': { background: '#e5e7eb', color: '#9ca3af' },
              transition: 'all 0.2s'
            }}
          >
            <Send />
          </IconButton>
        </Box>
      </Paper>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} TransitionComponent={Fade}>
        <MenuItem onClick={() => selectedMessage && handleDelete(selectedMessage.id)} sx={{ color: '#ef4444', '&:hover': { bgcolor: '#fee2e2' } }}>
          <Delete fontSize="small" sx={{ mr: 1 }} /> Delete Message
        </MenuItem>
      </Menu>
    </Box>
  );
}
