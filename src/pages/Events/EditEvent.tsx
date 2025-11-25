import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, Container } from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { getEventById, updateEvent } from '../../api/events.api';
import type { CreateEventDto } from '../../types/Event';
import { useSnackbar } from '../../components/SnackbarAlert';
import { Loader } from '../../components/Loader';

export function EditEvent() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState<CreateEventDto>({
    title: '',
    description: '',
    startsAt: new Date(),
    endsAt: new Date(),
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    if (!id) return;
    try {
      const event = await getEventById(parseInt(id));
      setFormData({
        title: event.title,
        description: event.description,
        startsAt: new Date(event.startsAt),
        endsAt: new Date(event.endsAt),
      });
      if (event.imageUrl) {
        setImagePreview(event.imageUrl.startsWith('http') ? event.imageUrl : `https://localhost:7206${event.imageUrl}`);
      }
    } catch (error) {
      showSnackbar('Failed to load event', 'error');
      navigate('/events');
    } finally {
      setFetching(false);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const errors = { ...fieldErrors };

    if (name === 'title' && !value.trim()) {
      errors.title = 'Event title is required';
    } else if (name === 'title' && value.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters';
    } else if (name === 'title') {
      delete errors.title;
    }

    if (name === 'description' && !value.trim()) {
      errors.description = 'Description is required';
    } else if (name === 'description' && value.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
    } else if (name === 'description') {
      delete errors.description;
    }

    if (name === 'startsAt' && formData.endsAt && new Date(value) >= formData.endsAt) {
      errors.startsAt = 'Start date must be before end date';
    } else if (name === 'startsAt') {
      delete errors.startsAt;
    }

    if (name === 'endsAt' && formData.startsAt && new Date(value) <= formData.startsAt) {
      errors.endsAt = 'End date must be after start date';
    } else if (name === 'endsAt') {
      delete errors.endsAt;
    }

    setFieldErrors(errors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (Object.keys(fieldErrors).length > 0) {
      showSnackbar('Please fix validation errors', 'error');
      return;
    }

    setLoading(true);

    try {
      await updateEvent(parseInt(id!), formData);
      showSnackbar('Event updated successfully', 'success');
      navigate('/events');
    } catch (error) {
      showSnackbar('Failed to update event', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('At') ? new Date(value) : value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  if (fetching) return <Loader />;

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Card sx={{ p: 4, borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
          <Typography variant="h4" gutterBottom>
            Edit Event
          </Typography>

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <TextField
              fullWidth
              label="Event Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              onBlur={handleBlur}
              error={!!fieldErrors.title}
              helperText={fieldErrors.title || 'At least 3 characters'}
              required
              sx={{ mb: 3 }}
            />
            
            <TextField
              fullWidth
              label="Description"
              name="description"
              multiline
              rows={4}
              value={formData.description}
              onChange={handleChange}
              onBlur={handleBlur}
              error={!!fieldErrors.description}
              helperText={fieldErrors.description || 'At least 10 characters'}
              required
              sx={{ mb: 3 }}
            />
            
            <TextField
              fullWidth
              label="Start Date & Time"
              name="startsAt"
              type="datetime-local"
              value={formData.startsAt.toISOString().slice(0, 16)}
              onChange={handleChange}
              onBlur={handleBlur}
              error={!!fieldErrors.startsAt}
              helperText={fieldErrors.startsAt}
              required
              sx={{ mb: 3 }}
              InputLabelProps={{ shrink: true }}
            />
            
            <TextField
              fullWidth
              label="End Date & Time"
              name="endsAt"
              type="datetime-local"
              value={formData.endsAt.toISOString().slice(0, 16)}
              onChange={handleChange}
              onBlur={handleBlur}
              error={!!fieldErrors.endsAt}
              helperText={fieldErrors.endsAt}
              required
              sx={{ mb: 3 }}
              InputLabelProps={{ shrink: true }}
            />

            <Button
              component="label"
              variant="outlined"
              startIcon={<CloudUpload />}
              sx={{ mb: 3 }}
            >
              Upload Event Image
              <input type="file" hidden accept="image/*" onChange={handleImageChange} />
            </Button>
            {imagePreview && (
              <Box sx={{ mb: 3 }}>
                <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8 }} />
              </Box>
            )}

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/events')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={loading || Object.keys(fieldErrors).length > 0}
                sx={{ background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)' }}
              >
                {loading ? 'Updating...' : 'Update Event'}
              </Button>
            </Box>
          </Box>
        </Card>
      </Box>
    </Container>
  );
}
