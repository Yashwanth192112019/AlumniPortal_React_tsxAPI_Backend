import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, Container } from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { createNews } from '../../api/news.api';
import type { CreateNewsDto } from '../../types/News';
import { useSnackbar } from '../../components/SnackbarAlert';

export function CreateNews() {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState<CreateNewsDto>({
    title: '',
    content: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting news with data:', { title: formData.title, content: formData.content, hasThumbnail: !!formData.thumbnail });
    setLoading(true);

    try {
      const result = await createNews(formData);
      console.log('News created, response:', result);
      showSnackbar('News created successfully', 'success');
      navigate('/news');
    } catch (error) {
      console.error('Failed to create news:', error);
      showSnackbar('Failed to create news', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log('Image file selected:', file.name, file.size);
      setFormData(prev => ({ ...prev, thumbnail: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Card sx={{ p: 4, borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
          <Typography variant="h4" gutterBottom>
            Create News Article
          </Typography>

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <TextField
              fullWidth
              label="News Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              sx={{ mb: 3 }}
            />
            
            <TextField
              fullWidth
              label="Content"
              name="content"
              multiline
              rows={8}
              value={formData.content}
              onChange={handleChange}
              required
              inputProps={{ minLength: 20 }}
              helperText="Minimum 20 characters"
              sx={{ mb: 3 }}
            />

            <Button component="label" variant="outlined" startIcon={<CloudUpload />} sx={{ mb: 3 }}>
              Upload Thumbnail Image
              <input type="file" hidden accept="image/*" onChange={handleImageChange} />
            </Button>
            {imagePreview && <Box sx={{ mb: 3 }}><img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8 }} /></Box>}

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/news')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{ background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)' }}
              >
                {loading ? 'Creating...' : 'Create News'}
              </Button>
            </Box>
          </Box>
        </Card>
      </Box>
    </Container>
  );
}
