import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Avatar, IconButton, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions, List, ListItem, ListItemAvatar, ListItemText, Divider, Collapse, Tabs, Tab } from '@mui/material';
import { FavoriteOutlined, Favorite, ChatBubbleOutline, CloudUpload, Delete, Edit, Send, Share } from '@mui/icons-material';
import { getPosts, getPostsByUser, createPost, updatePost, deletePost, likePost, unlikePost, getLikesCount, getLikedUsers, getCommentsByPost, addComment, deleteComment } from '../../api/post.api';
import { getAcceptedConnections } from '../../api/connection.api';
import { sendMessage } from '../../api/message.api';
import type { Connection } from '../../types/Connection';
import type { PostDto, PostCreateDto, LikeDto, CommentDto, CommentCreateDto } from '../../types/Post';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';
import { tokenstore } from '../../auth/tokenstore';
import { jwtDecode } from 'jwt-decode';

export function PostList() {
  const [posts, setPosts] = useState<PostDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState<{ open: boolean; post: PostDto | null }>({ open: false, post: null });
  const [likesDialog, setLikesDialog] = useState<{ open: boolean; likes: LikeDto[] }>({ open: false, likes: [] });
  const [commentsDialog, setCommentsDialog] = useState<{ open: boolean; comments: CommentDto[] }>({ open: false, comments: [] });
  const [newPost, setNewPost] = useState<PostCreateDto>({});
  const [editPost, setEditPost] = useState<PostCreateDto>({});
  const [imagePreview, setImagePreview] = useState('');
  const [editImagePreview, setEditImagePreview] = useState('');
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [comments, setComments] = useState<Record<string, CommentDto[]>>({});
  const [newComment, setNewComment] = useState<Record<string, string>>({});
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState(0);
  const [shareDialog, setShareDialog] = useState<{ open: boolean; post: PostDto | null }>({ open: false, post: null });
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loadedLikes, setLoadedLikes] = useState<Set<string>>(new Set());
  const { showSnackbar } = useSnackbar();
  const userId = getUserId();

  function getUserId() {
    const token = tokenstore.get();
    if (!token) return '';
    const decoded: any = jwtDecode(token);
    return decoded.sub || decoded.nameid || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
  }

  useEffect(() => {
    loadPosts();
  }, [activeTab]);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const data = activeTab === 0 ? await getPosts() : await getPostsByUser(userId);
      setPosts(data);
      // Load likes status for all posts
      data.forEach(post => {
        if (!loadedLikes.has(post.id)) {
          checkIfLiked(post.id);
          loadLikesCount(post.id);
        }
      });
    } catch (error) {
      showSnackbar('Failed to load posts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const checkIfLiked = async (postId: string) => {
    if (loadedLikes.has(postId)) return;
    setLoadedLikes(prev => new Set(prev).add(postId));
    try {
      const likes = await getLikedUsers(postId);
      const isLiked = likes.some(like => like.userId === userId);
      if (isLiked) {
        setLikedPosts(prev => new Set(prev).add(postId));
      }
    } catch (error) {}
  };

  const loadLikesCount = async (postId: string) => {
    if (posts.find(p => p.id === postId)?.likesCount !== undefined) return;
    try {
      const { likesCount } = await getLikesCount(postId);
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, likesCount } : p));
    } catch (error) {}
  };

  const handleLike = async (postId: string) => {
    try {
      if (likedPosts.has(postId)) {
        await unlikePost(postId);
        setLikedPosts(prev => { const newSet = new Set(prev); newSet.delete(postId); return newSet; });
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, likesCount: (p.likesCount || 1) - 1 } : p));
      } else {
        await likePost(postId);
        setLikedPosts(prev => new Set(prev).add(postId));
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, likesCount: (p.likesCount || 0) + 1 } : p));
      }
    } catch (error: any) {
      showSnackbar(error.response?.data?.message || 'Failed to update like', 'error');
    }
  };

  const handleViewLikes = async (postId: string) => {
    try {
      const likes = await getLikedUsers(postId);
      console.log('Likes data:', likes);
      setLikesDialog({ open: true, likes });
    } catch (error) {
      showSnackbar('Failed to load likes', 'error');
    }
  };

  const handleViewComments = async (postId: string) => {
    try {
      const data = await getCommentsByPost(postId);
      console.log('Comments data:', data);
      setCommentsDialog({ open: true, comments: data });
    } catch (error) {
      showSnackbar('Failed to load comments', 'error');
    }
  };

  const handleToggleComments = async (postId: string) => {
    if (expandedComments.has(postId)) {
      setExpandedComments(prev => { const newSet = new Set(prev); newSet.delete(postId); return newSet; });
    } else {
      setExpandedComments(prev => new Set(prev).add(postId));
      if (!comments[postId]) {
        try {
          const data = await getCommentsByPost(postId);
          setComments(prev => ({ ...prev, [postId]: data }));
        } catch (error) {
          showSnackbar('Failed to load comments', 'error');
        }
      }
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!newComment[postId]?.trim()) return;
    try {
      const comment = await addComment({ postId, content: newComment[postId] });
      setComments(prev => ({ ...prev, [postId]: [...(prev[postId] || []), comment] }));
      setNewComment(prev => ({ ...prev, [postId]: '' }));
    } catch (error) {
      showSnackbar('Failed to add comment', 'error');
    }
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    if (!confirm('Delete this comment?')) return;
    try {
      await deleteComment(commentId);
      setComments(prev => ({ ...prev, [postId]: prev[postId].filter(c => c.id !== commentId) }));
      showSnackbar('Comment deleted', 'success');
    } catch (error) {
      showSnackbar('Failed to delete comment', 'error');
    }
  };

  const handleCreatePost = async () => {
    try {
      await createPost(newPost);
      showSnackbar('Post created', 'success');
      setCreateDialog(false);
      setNewPost({});
      setImagePreview('');
      loadPosts();
    } catch (error) {
      showSnackbar('Failed to create post', 'error');
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm('Delete this post?')) return;
    try {
      await deletePost(postId);
      showSnackbar('Post deleted', 'success');
      loadPosts();
    } catch (error) {
      showSnackbar('Failed to delete post', 'error');
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewPost(prev => ({ ...prev, postimage: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditPost(prev => ({ ...prev, postimage: file }));
      setEditImagePreview(URL.createObjectURL(file));
    }
  };

  const handleOpenEdit = (post: PostDto) => {
    setEditPost({ caption: post.caption });
    setEditImagePreview(post.imageUrl?.startsWith('http') ? post.imageUrl : post.imageUrl ? `https://localhost:7206${post.imageUrl}` : '');
    setEditDialog({ open: true, post });
  };

  const handleUpdatePost = async () => {
    if (!editDialog.post) return;
    try {
      await updatePost(editDialog.post.id, editPost);
      showSnackbar('Post updated', 'success');
      setEditDialog({ open: false, post: null });
      setEditPost({});
      setEditImagePreview('');
      loadPosts();
    } catch (error) {
      showSnackbar('Failed to update post', 'error');
    }
  };

  const handleOpenShare = async (post: PostDto) => {
    try {
      const conns = await getAcceptedConnections();
      setConnections(conns);
      setShareDialog({ open: true, post });
    } catch (error) {
      showSnackbar('Failed to load connections', 'error');
    }
  };

  const handleSharePost = async (receiverId: string) => {
    if (!shareDialog.post) return;
    try {
      const postUrl = `${window.location.origin}/posts`;
      const authorName = shareDialog.post.user ? `${shareDialog.post.user.firstName} ${shareDialog.post.user.lastName}` : 'Someone';
      const message = `🔗 Shared Post\n\nCheck out this post by ${authorName}:\n"${shareDialog.post.caption || 'No caption'}"\n\nView post: ${postUrl}`;
      await sendMessage({ receiverId, content: message });
      showSnackbar('Post shared successfully!', 'success');
      setShareDialog({ open: false, post: null });
    } catch (error) {
      showSnackbar('Failed to share post', 'error');
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 900, mx: 'auto', minHeight: '100vh', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, color: '#fff', mb: 1, textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>Posts</Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>Share your thoughts with the community</Typography>
        </Box>
        <Button variant="contained" onClick={() => setCreateDialog(true)} sx={{ background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)', fontWeight: 600, px: 3, py: 1.5, boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)' }}>Create Post</Button>
      </Box>

      <Tabs 
        value={activeTab} 
        onChange={(_, v) => setActiveTab(v)} 
        sx={{ 
          mb: 3,
          '& .MuiTab-root': { color: 'rgba(255,255,255,0.7)', fontWeight: 600, fontSize: '1rem' },
          '& .Mui-selected': { color: '#fff' },
          '& .MuiTabs-indicator': { backgroundColor: '#667eea', height: 3 }
        }}
      >
        <Tab label="All Posts" />
        <Tab label="My Posts" />
      </Tabs>

      {loading ? <Loader /> : posts.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center', background: 'rgba(30, 30, 48, 0.6)', border: '1px solid rgba(102, 126, 234, 0.2)' }}>
          <ChatBubbleOutline sx={{ fontSize: 80, color: 'rgba(102, 126, 234, 0.3)', mb: 2 }} />
          <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem' }}>No posts yet. Be the first to create one!</Typography>
        </Card>
      ) : posts.map((post) => {
        const imageUrl = post.imageUrl?.startsWith('http') ? post.imageUrl : post.imageUrl ? `https://localhost:7206${post.imageUrl}` : null;
        const userImageUrl = post.user?.profileImageUrl?.startsWith('http') ? post.user.profileImageUrl : post.user?.profileImageUrl ? `https://localhost:7206${post.user.profileImageUrl}` : null;
        const userName = post.user ? `${post.user.firstName} ${post.user.lastName}` : 'Unknown User';
        const isOwner = post.userId === userId;
        return (
          <Card key={post.id} sx={{ 
            mb: 3, 
            borderRadius: 3, 
            background: 'linear-gradient(145deg, #1e1e30 0%, #2a2a40 100%)',
            border: '1px solid rgba(102, 126, 234, 0.2)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 12px 48px rgba(102, 126, 234, 0.3)',
              border: '1px solid rgba(102, 126, 234, 0.5)',
              transform: 'translateY(-4px)'
            }
          }}>
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ p: 3, pb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar src={userImageUrl || undefined} sx={{ width: 50, height: 50, border: '2px solid rgba(102, 126, 234, 0.3)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>{userName.charAt(0)}</Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#fff', fontSize: '1.1rem' }}>{userName}</Typography>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {new Date(post.createdAt).toLocaleDateString()} • {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </Box>
                  </Box>
                  {isOwner && activeTab === 1 && (
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" sx={{ color: '#667eea', background: 'rgba(102, 126, 234, 0.1)', '&:hover': { background: 'rgba(102, 126, 234, 0.2)' } }} onClick={() => handleOpenEdit(post)}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" sx={{ color: '#f44336', background: 'rgba(244, 67, 54, 0.1)', '&:hover': { background: 'rgba(244, 67, 54, 0.2)' } }} onClick={() => handleDeletePost(post.id)}><Delete fontSize="small" /></IconButton>
                    </Box>
                  )}
                </Box>
                {post.caption && <Typography variant="body1" sx={{ mb: 2, color: 'rgba(255,255,255,0.9)', lineHeight: 1.6, fontSize: '1rem' }}>{post.caption}</Typography>}
              </Box>
              {imageUrl && <Box component="img" src={imageUrl} sx={{ width: '100%', maxHeight: 500, objectFit: 'cover', borderTop: '1px solid rgba(102, 126, 234, 0.1)', borderBottom: '1px solid rgba(102, 126, 234, 0.1)' }} />}
              <Box sx={{ p: 2, pt: 2.5, borderTop: '1px solid rgba(102, 126, 234, 0.1)', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', background: 'rgba(102, 126, 234, 0.1)', borderRadius: 2, px: 1.5, py: 0.5 }}>
                  <IconButton 
                    size="small" 
                    onClick={() => handleLike(post.id)} 
                    sx={{ color: likedPosts.has(post.id) ? '#f44336' : 'rgba(255,255,255,0.7)', p: 0.5 }}
                  >
                    {likedPosts.has(post.id) ? <Favorite fontSize="small" /> : <FavoriteOutlined fontSize="small" />}
                  </IconButton>
                  <Typography 
                    variant="body2" 
                    sx={{ cursor: 'pointer', color: 'rgba(255,255,255,0.9)', fontWeight: 600, ml: 0.5 }} 
                    onClick={() => handleViewLikes(post.id)}
                  >
                    {post.likesCount ?? 0}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', background: 'rgba(102, 126, 234, 0.1)', borderRadius: 2, px: 1.5, py: 0.5 }}>
                  <IconButton size="small" onClick={() => handleToggleComments(post.id)} sx={{ color: 'rgba(255,255,255,0.7)', p: 0.5 }}><ChatBubbleOutline fontSize="small" /></IconButton>
                  <Typography variant="body2" sx={{ cursor: 'pointer', color: 'rgba(255,255,255,0.9)', fontWeight: 600, ml: 0.5 }} onClick={() => handleViewComments(post.id)}>{comments[post.id]?.length || 0}</Typography>
                </Box>
                <IconButton size="small" onClick={() => handleOpenShare(post)} sx={{ color: '#667eea', background: 'rgba(102, 126, 234, 0.1)', '&:hover': { background: 'rgba(102, 126, 234, 0.2)' }, ml: 'auto' }}><Share fontSize="small" /></IconButton>
              </Box>
              <Collapse in={expandedComments.has(post.id)}>
                <Box sx={{ p: 3, pt: 2, background: 'rgba(0,0,0,0.2)', borderTop: '1px solid rgba(102, 126, 234, 0.1)' }}>
                  <List dense sx={{ mb: 2 }}>
                    {comments[post.id]?.map(comment => (
                      <ListItem key={comment.id} sx={{ px: 0, py: 1.5, alignItems: 'flex-start' }} secondaryAction={comment.userId === userId && <IconButton size="small" sx={{ color: '#f44336' }} onClick={() => handleDeleteComment(post.id, comment.id)}><Delete fontSize="small" /></IconButton>}>
                        <ListItemAvatar><Avatar sx={{ border: '2px solid rgba(102, 126, 234, 0.3)' }}>{comment.user?.firstName?.charAt(0) || 'U'}</Avatar></ListItemAvatar>
                        <ListItemText 
                          primary={<Typography sx={{ color: '#fff', fontWeight: 600, fontSize: '0.95rem' }}>{comment.user ? `${comment.user.firstName} ${comment.user.lastName}` : 'Unknown'}</Typography>} 
                          secondary={<Typography sx={{ color: 'rgba(255,255,255,0.7)', mt: 0.5 }}>{comment.content}</Typography>} 
                        />
                      </ListItem>
                    ))}
                  </List>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField 
                      fullWidth 
                      size="small" 
                      placeholder="Add a comment..." 
                      value={newComment[post.id] || ''} 
                      onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))} 
                      onKeyPress={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          bgcolor: 'rgba(42, 42, 64, 0.6)',
                          border: '1px solid rgba(102, 126, 234, 0.3)',
                          borderRadius: 2,
                          color: '#fff',
                          '&:hover': { border: '1px solid rgba(102, 126, 234, 0.5)' },
                          '&.Mui-focused': { border: '1px solid #667eea' }
                        },
                        '& .MuiOutlinedInput-input': { color: '#fff' },
                        '& .MuiOutlinedInput-input::placeholder': { color: 'rgba(255,255,255,0.5)' }
                      }}
                    />
                    <IconButton sx={{ color: '#667eea', background: 'rgba(102, 126, 234, 0.2)', '&:hover': { background: 'rgba(102, 126, 234, 0.3)' } }} onClick={() => handleAddComment(post.id)} disabled={!newComment[post.id]?.trim()}><Send /></IconButton>
                  </Box>
                </Box>
              </Collapse>
            </CardContent>
          </Card>
        );
      })}

      <Dialog open={createDialog} onClose={() => setCreateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Post</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline rows={4} placeholder="What's on your mind?" value={newPost.caption || ''} onChange={(e) => setNewPost(prev => ({ ...prev, caption: e.target.value }))} sx={{ mt: 2, mb: 2 }} />
          <Button component="label" variant="outlined" startIcon={<CloudUpload />} fullWidth><input type="file" hidden accept="image/*" onChange={handleImageChange} />Upload Image</Button>
          {imagePreview && <Box sx={{ mt: 2 }}><img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8 }} /></Box>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialog(false)}>Cancel</Button>
          <Button onClick={handleCreatePost} variant="contained">Post</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={likesDialog.open} onClose={() => setLikesDialog({ open: false, likes: [] })} maxWidth="xs" fullWidth>
        <DialogTitle>Liked by ({likesDialog.likes.length})</DialogTitle>
        <DialogContent>
          {likesDialog.likes.length === 0 ? (
            <Typography color="textSecondary">No likes yet</Typography>
          ) : (
            <List>
              {likesDialog.likes.map(like => {
                const userImageUrl = like.user?.profileImageUrl?.startsWith('http') ? like.user.profileImageUrl : like.user?.profileImageUrl ? `https://localhost:7206${like.user.profileImageUrl}` : null;
                const firstName = like.user?.firstName || 'Unknown';
                const lastName = like.user?.lastName || 'User';
                const likeName = `${firstName} ${lastName}`;
                return (
                  <ListItem key={like.id}>
                    <ListItemAvatar>
                      <Avatar src={userImageUrl || undefined}>{firstName.charAt(0)}</Avatar>
                    </ListItemAvatar>
                    <ListItemText primary={likeName} />
                  </ListItem>
                );
              })}
            </List>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setLikesDialog({ open: false, likes: [] })}>Close</Button></DialogActions>
      </Dialog>

      <Dialog open={commentsDialog.open} onClose={() => setCommentsDialog({ open: false, comments: [] })} maxWidth="sm" fullWidth>
        <DialogTitle>Comments ({commentsDialog.comments.length})</DialogTitle>
        <DialogContent>
          {commentsDialog.comments.length === 0 ? (
            <Typography color="textSecondary">No comments yet</Typography>
          ) : (
            <List>
              {commentsDialog.comments.map(comment => {
                const userImageUrl = comment.user?.profileImageUrl?.startsWith('http') ? comment.user.profileImageUrl : comment.user?.profileImageUrl ? `https://localhost:7206${comment.user.profileImageUrl}` : null;
                const firstName = comment.user?.firstName || 'Unknown';
                const lastName = comment.user?.lastName || 'User';
                const commentName = `${firstName} ${lastName}`;
                return (
                  <ListItem key={comment.id} alignItems="flex-start">
                    <ListItemAvatar>
                      <Avatar src={userImageUrl || undefined}>{firstName.charAt(0)}</Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={commentName}
                      secondary={
                        <>
                          <Typography component="span" variant="body2" color="text.primary">
                            {comment.content}
                          </Typography>
                          <Typography component="span" variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                            {new Date(comment.createdAt).toLocaleString()}
                          </Typography>
                        </>
                      }
                    />
                  </ListItem>
                );
              })}
            </List>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setCommentsDialog({ open: false, comments: [] })}>Close</Button></DialogActions>
      </Dialog>

      <Dialog open={editDialog.open} onClose={() => setEditDialog({ open: false, post: null })} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Post</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline rows={4} placeholder="What's on your mind?" value={editPost.caption || ''} onChange={(e) => setEditPost(prev => ({ ...prev, caption: e.target.value }))} sx={{ mt: 2, mb: 2 }} />
          <Button component="label" variant="outlined" startIcon={<CloudUpload />} fullWidth><input type="file" hidden accept="image/*" onChange={handleEditImageChange} />Change Image</Button>
          {editImagePreview && <Box sx={{ mt: 2 }}><img src={editImagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8 }} /></Box>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog({ open: false, post: null })}>Cancel</Button>
          <Button onClick={handleUpdatePost} variant="contained">Update</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={shareDialog.open} onClose={() => setShareDialog({ open: false, post: null })} maxWidth="xs" fullWidth>
        <DialogTitle>Share Post</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>Share this post with your connections via message</Typography>
          {connections.length === 0 ? (
            <Typography color="textSecondary">No connections available</Typography>
          ) : (
            <List>
              {connections.map(conn => {
                const otherUser = conn.requesterId === userId ? conn.receiver : conn.requester;
                const userName = otherUser ? `${otherUser.firstName} ${otherUser.lastName}` : 'Unknown User';
                const userImageUrl = otherUser?.profileImageUrl?.startsWith('http') ? otherUser.profileImageUrl : otherUser?.profileImageUrl ? `https://localhost:7206${otherUser.profileImageUrl}` : null;
                return (
                  <ListItem key={conn.id} secondaryAction={<Button size="small" variant="contained" onClick={() => handleSharePost(otherUser?.id || '')}>Share</Button>}>
                    <ListItemAvatar><Avatar src={userImageUrl || undefined}>{userName.charAt(0)}</Avatar></ListItemAvatar>
                    <ListItemText primary={userName} secondary={otherUser?.email} />
                  </ListItem>
                );
              })}
            </List>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setShareDialog({ open: false, post: null })}>Close</Button></DialogActions>
      </Dialog>
    </Box>
  );
}
