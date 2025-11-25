import { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, Paper, IconButton, Avatar } from '@mui/material';
import { Event, Newspaper, PostAdd, People, TrendingUp, Notifications } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { tokenstore } from '../auth/tokenstore';
import { getEvents } from '../api/events.api';
import { getNews } from '../api/news.api';
import { getPosts } from '../api/post.api';
import { getAcceptedConnections } from '../api/connection.api';
import { Loader } from '../components/Loader';

export function Dashboard() {
  const navigate = useNavigate();
  const role = tokenstore.getrole();
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({ events: 0, news: 0, posts: 0, connections: 0 });

  useEffect(() => {
    loadCounts();
  }, []);

  const loadCounts = async () => {
    try {
      const [events, news, posts, connections] = await Promise.all([
        getEvents(),
        getNews(),
        getPosts(),
        getAcceptedConnections()
      ]);
      setCounts({
        events: events.length,
        news: news.length,
        posts: posts.length,
        connections: connections.length
      });
    } catch (error) {
      console.error('Failed to load counts', error);
    } finally {
      setLoading(false);
    }
  };

  const getWelcomeMessage = () => {
    switch (role) {
      case 'Admin':
        return 'Admin Dashboard';
      case 'Faculty':
        return 'Faculty Dashboard';
      default:
        return 'Alumni Dashboard';
    }
  };

  const getDashboardCards = () => [
    { title: 'Events', count: counts.events, color: '#667eea', icon: <Event sx={{ fontSize: 40 }} />, path: '/events', description: 'Upcoming events' },
    { title: 'News', count: counts.news, color: '#2196F3', icon: <Newspaper sx={{ fontSize: 40 }} />, path: '/news', description: 'Latest updates' },
    { title: 'Posts', count: counts.posts, color: '#FF9800', icon: <PostAdd sx={{ fontSize: 40 }} />, path: '/posts', description: 'Community posts' },
    { title: 'Connections', count: counts.connections, color: '#4CAF50', icon: <People sx={{ fontSize: 40 }} />, path: '/connections', description: 'Your network' },
  ];

  if (loading) return <Loader />;

  return (
    <Box sx={{ p: 4, minHeight: '100vh', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" fontWeight="bold" gutterBottom sx={{ color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
          {getWelcomeMessage()}
        </Typography>
        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>
          Welcome back! Here's what's happening in your network.
        </Typography>
      </Box>
      
      <Grid container spacing={3}>
        {getDashboardCards().map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              onClick={() => navigate(card.path)}
              sx={{
                cursor: 'pointer',
                background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                border: '1px solid rgba(102, 126, 234, 0.2)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: `0 12px 48px ${card.color}40`,
                  border: `1px solid ${card.color}`,
                }
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ p: 1.5, borderRadius: 2, background: `${card.color}15`, color: card.color }}>
                    {card.icon}
                  </Box>
                  <IconButton size="small" sx={{ color: card.color }}>
                    <TrendingUp />
                  </IconButton>
                </Box>
                <Typography variant="h3" fontWeight="bold" sx={{ color: card.color, mb: 1 }}>
                  {card.count}
                </Typography>
                <Typography variant="h6" fontWeight="600" gutterBottom sx={{ color: '#fff' }}>
                  {card.title}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                  {card.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 3, background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)', border: '1px solid rgba(102, 126, 234, 0.2)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Notifications sx={{ mr: 1, color: '#667eea' }} />
              <Typography variant="h6" fontWeight="600" sx={{ color: '#fff' }}>
                Quick Actions
              </Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Card onClick={() => navigate('/posts')} sx={{ cursor: 'pointer', p: 2, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.2)', '&:hover': { background: 'rgba(102, 126, 234, 0.2)', boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)' } }}>
                  <Typography variant="body1" fontWeight="600" sx={{ color: '#fff' }}>📝 Create a Post</Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>Share your thoughts</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card onClick={() => navigate('/events')} sx={{ cursor: 'pointer', p: 2, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.2)', '&:hover': { background: 'rgba(102, 126, 234, 0.2)', boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)' } }}>
                  <Typography variant="body1" fontWeight="600" sx={{ color: '#fff' }}>📅 Browse Events</Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>Find upcoming events</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card onClick={() => navigate('/connections')} sx={{ cursor: 'pointer', p: 2, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.2)', '&:hover': { background: 'rgba(102, 126, 234, 0.2)', boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)' } }}>
                  <Typography variant="body1" fontWeight="600" sx={{ color: '#fff' }}>👥 Connect</Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>Expand your network</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card onClick={() => navigate('/news')} sx={{ cursor: 'pointer', p: 2, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.2)', '&:hover': { background: 'rgba(102, 126, 234, 0.2)', boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)' } }}>
                  <Typography variant="body1" fontWeight="600" sx={{ color: '#fff' }}>📰 Read News</Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>Stay updated</Typography>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <Typography variant="h6" fontWeight="600" gutterBottom>
              💡 Did You Know?
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 2 }}>
              You can share posts with your connections by clicking the share button!
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Stay active and engage with your alumni community to build stronger connections.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
