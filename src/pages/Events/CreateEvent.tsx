import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Card, TextField, Button, Typography, Container } from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { createEvent } from '../../api/events.api';
import type { CreateEventDto } from '../../types/Event';
import { useSnackbar } from '../../components/SnackbarAlert';

export function CreateEvent() {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState<CreateEventDto>({
    title: '',
    description: '',
    startsAt: new Date(),
    endsAt: new Date(Date.now() + 3600000), // 1 hour later
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate dates
    const now = new Date().getTime();
    const startTime = new Date(formData.startsAt).getTime();
    const endTime = new Date(formData.endsAt).getTime();
    
    if (startTime < now) {
      showSnackbar('Start date cannot be in the past', 'error');
      return;
    }
    if (endTime <= startTime) {
      showSnackbar('End date must be after start date', 'error');
      return;
    }
    
    setLoading(true);

    try {
      await createEvent(formData);
      showSnackbar('Event created successfully', 'success');
      navigate('/events');
    } catch (error) {
      showSnackbar('Failed to create event', 'error');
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

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Card sx={{ p: 4, borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
          <Typography variant="h4" gutterBottom>
            Create New Event
          </Typography>

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <TextField
              fullWidth
              label="Event Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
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
                disabled={loading}
                sx={{ background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)' }}
              >
                {loading ? 'Creating...' : 'Create Event'}
              </Button>
            </Box>
          </Box>
        </Card>
      </Box>
    </Container>
  );
}
