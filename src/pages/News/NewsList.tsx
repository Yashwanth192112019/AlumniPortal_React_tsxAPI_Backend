import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Button, Grid, Tabs, Tab, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import { Edit, Delete, CloudUpload } from '@mui/icons-material';
import { getNews, updateNews, deleteNews } from '../../api/news.api';
import type { NewsDto, UpdateNewsDto } from '../../types/News';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';
import { tokenstore } from '../../auth/tokenstore';
import { jwtDecode } from 'jwt-decode';

export function NewsList() {
  const [news, setNews] = useState<NewsDto[]>([]);
  const [myNews, setMyNews] = useState<NewsDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [editDialog, setEditDialog] = useState<{ open: boolean; news: NewsDto | null }>({ open: false, news: null });
  const [editForm, setEditForm] = useState<UpdateNewsDto>({ title: '', content: '' });
  const [imagePreview, setImagePreview] = useState<string>('');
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
    loadNews();
  }, []);

  const loadNews = async () => {
    try {
      const data = await getNews();
      setNews(data);
      setMyNews(data.filter(n => n.publishedByUserId === userId));
    } catch (error) {
      showSnackbar('Failed to load news', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (newsItem: NewsDto) => {
    setEditForm({ title: newsItem.title, content: newsItem.content });
    setEditDialog({ open: true, news: newsItem });
    setImagePreview('');
  };

  const handleUpdate = async () => {
    if (!editDialog.news) return;
    try {
      await updateNews(editDialog.news.id, editForm);
      showSnackbar('News updated successfully', 'success');
      setEditDialog({ open: false, news: null });
      loadNews();
    } catch (error) {
      showSnackbar('Failed to update news', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this news article?')) return;
    try {
      await deleteNews(id);
      showSnackbar('News deleted successfully', 'success');
      loadNews();
    } catch (error) {
      showSnackbar('Failed to delete news', 'error');
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditForm(prev => ({ ...prev, thumbnail: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  if (loading) return <Loader />;

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      {/* Hero Header */}
      <Box sx={{ 
        background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)', 
        borderBottom: '2px solid rgba(102, 126, 234, 0.3)',
        color: 'white', 
        py: 8, 
        px: 3,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(102, 126, 234, 0.15) 0%, transparent 70%)',
          top: '-250px',
          right: '-100px',
          borderRadius: '50%'
        }
      }}>
        <Box sx={{ maxWidth: 1200, mx: 'auto', position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h2" fontWeight="bold" gutterBottom>📰 News & Updates</Typography>
              <Typography variant="h6" sx={{ opacity: 0.9 }}>Stay informed with the latest happenings</Typography>
            </Box>
            {(role === 'Admin' || role === 'Faculty') && (
              <Button
                variant="contained"
                href="/news/create"
                sx={{ 
                  background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)', 
                  color: '#fff',
                  px: 4,
                  py: 1.5,
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  '&:hover': { background: 'linear-gradient(45deg, #5568d3 30%, #6a3f8f 90%)' }
                }}
              >
                + Create News
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1200, mx: 'auto', px: 3, py: 4 }}>
        <Tabs 
          value={tab} 
          onChange={(_, v) => setTab(v)} 
          sx={{ 
            mb: 4,
            '& .MuiTab-root': {
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
              color: 'rgba(255,255,255,0.7)'
            },
            '& .Mui-selected': { color: '#fff' },
            '& .MuiTabs-indicator': { backgroundColor: '#667eea', height: 3 }
          }}
        >
          <Tab label="All News" />
          {(role === 'Admin' || role === 'Faculty') && <Tab label={`My News (${myNews.length})`} />}
        </Tabs>

        {tab === 0 && (
          <Grid container spacing={3}>
            {news.map((item, index) => {
              const imageUrl = item.imageUrl ? (item.imageUrl.startsWith('http') ? item.imageUrl : `https://localhost:7206${item.imageUrl}`) : '';
              const isLarge = false;
              return (
                <Grid item xs={12} sm={6} md={4} key={item.id}>
                  <Card sx={{ 
                    height: '100%', 
                    borderRadius: 3, 
                    background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
                    border: '1px solid rgba(102, 126, 234, 0.2)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4)', 
                    transition: 'all 0.3s',
                    overflow: 'hidden',
                    '&:hover': { 
                      transform: 'translateY(-8px)', 
                      boxShadow: '0 12px 48px rgba(102, 126, 234, 0.3)',
                      border: '1px solid rgba(102, 126, 234, 0.5)'
                    }
                  }}>
                    {imageUrl && (
                      <Box 
                        component="img" 
                        src={imageUrl} 
                        sx={{ 
                          width: '100%', 
                          height: 200, 
                          objectFit: 'cover',
                          transition: 'transform 0.3s',
                          '&:hover': { transform: 'scale(1.05)' }
                        }} 
                        onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                      />
                    )}
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Box sx={{ 
                          width: 8, 
                          height: 8, 
                          borderRadius: '50%', 
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                        }} />
                        <Typography variant="caption" sx={{ 
                          color: '#667eea', 
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: 1
                        }}>
                          {new Date(item.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="h6" 
                        fontWeight="bold" 
                        gutterBottom
                        sx={{ 
                          mb: 2,
                          lineHeight: 1.3,
                          color: '#fff'
                        }}
                      >
                        {item.title}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          lineHeight: 1.6,
                          color: 'rgba(255,255,255,0.7)',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {item.content}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        {tab === 1 && (role === 'Admin' || role === 'Faculty') && (
        <Grid container spacing={3}>
          {myNews.map((item) => {
            const imageUrl = item.imageUrl ? (item.imageUrl.startsWith('http') ? item.imageUrl : `https://localhost:7206${item.imageUrl}`) : '';
            return (
              <Grid item xs={12} md={6} key={item.id}>
                <Card sx={{ height: '100%', borderRadius: 3, background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)', border: '1px solid rgba(102, 126, 234, 0.2)', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>
                  {imageUrl && <Box component="img" src={imageUrl} sx={{ width: '100%', height: 200, objectFit: 'cover' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ color: '#fff' }}>{item.title}</Typography>
                    <Typography variant="body2" sx={{ mb: 2, color: 'rgba(255,255,255,0.7)' }}>{item.content.substring(0, 150)}...</Typography>
                    <Typography variant="caption" display="block" sx={{ mb: 2, color: 'rgba(255,255,255,0.5)' }}>{new Date(item.publishedAt).toLocaleDateString()}</Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button variant="outlined" startIcon={<Edit />} onClick={() => handleEdit(item)} fullWidth sx={{ borderColor: '#667eea', color: '#667eea', '&:hover': { borderColor: '#764ba2', background: 'rgba(102, 126, 234, 0.1)' } }}>Edit</Button>
                      <Button variant="outlined" startIcon={<Delete />} onClick={() => handleDelete(item.id)} sx={{ borderColor: '#f44336', color: '#f44336', '&:hover': { borderColor: '#d32f2f', background: 'rgba(244, 67, 54, 0.1)' } }}>Delete</Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

        {tab === 0 && news.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 12 }}>
            <Typography variant="h4" gutterBottom sx={{ color: 'rgba(255,255,255,0.7)' }}>📭 No News Yet</Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.5)' }}>Check back later for updates!</Typography>
          </Box>
        )}

        {tab === 1 && myNews.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 12 }}>
            <Typography variant="h4" gutterBottom sx={{ color: 'rgba(255,255,255,0.7)' }}>📝 No News Created</Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.5)' }}>Start creating news articles to share with the community!</Typography>
          </Box>
        )}
      </Box>

      <Dialog open={editDialog.open} onClose={() => setEditDialog({ open: false, news: null })} maxWidth="md" fullWidth>
        <DialogTitle>Edit News</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Title" value={editForm.title} onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))} sx={{ mt: 2, mb: 3 }} />
          <TextField fullWidth label="Content" multiline rows={6} value={editForm.content} onChange={(e) => setEditForm(prev => ({ ...prev, content: e.target.value }))} sx={{ mb: 3 }} />
          <Button component="label" variant="outlined" startIcon={<CloudUpload />} sx={{ mb: 2 }}>
            Upload New Image
            <input type="file" hidden accept="image/*" onChange={handleImageChange} />
          </Button>
          {imagePreview && <Box sx={{ mt: 2 }}><img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8 }} /></Box>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog({ open: false, news: null })}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained">Update</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
