import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, Typography, Avatar, Divider, IconButton, Tooltip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { tokenstore } from '../auth/tokenstore';
import { useState } from 'react';
import { Dashboard, Event, Newspaper, PostAdd, School, People, Person, Logout, Menu as MenuIcon, ChevronLeft } from '@mui/icons-material';

const drawerWidth = 280;

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = tokenstore.getrole();
  const [open, setOpen] = useState(true);

  const handleLogout = () => {
    tokenstore.clear();
    navigate('/login');
  };

  const getNavLinks = () => {
    const links = [
      { label: 'Dashboard', path: '/dashboard', icon: <Dashboard /> },
      { label: 'Events', path: '/events', icon: <Event /> },
      { label: 'News', path: '/news', icon: <Newspaper /> },
      { label: 'Posts', path: '/posts', icon: <PostAdd /> },
      { label: 'Alumni', path: '/alumni', icon: <School /> },
      { label: 'Connections', path: '/connections', icon: <People /> },
    ];

    // Add Profile for Alumni
    if (role === 'Alumni') {
      links.push({ label: 'My Profile', path: '/alumni/profile', icon: <Person /> });
    }

    // Add Profile for Faculty
    if (role === 'Faculty') {
      links.push({ label: 'My Profile', path: '/profile', icon: <Person /> });
    }

    // Add Admin links
    if (role === 'Admin') {
      links.push({ label: 'Manage Users', path: '/admin/users', icon: <People /> });
      links.push({ label: 'Manage Roles', path: '/admin/roles', icon: <People /> });
    }

    return links;
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? drawerWidth : 70,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? drawerWidth : 70,
          boxSizing: 'border-box',
          background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
          color: 'white',
          borderRight: 'none',
          boxShadow: '4px 0 20px rgba(0,0,0,0.3)',
          transition: 'width 0.3s ease',
          overflowX: 'hidden'
        },
      }}
    >
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {open && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 2,
                fontWeight: 'bold',
                fontSize: '1.2rem'
              }}
            >
              A
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                Alumni Portal
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                {role}
              </Typography>
            </Box>
          </Box>
        )}
        <IconButton onClick={() => setOpen(!open)} sx={{ color: 'white' }}>
          {open ? <ChevronLeft /> : <MenuIcon />}
        </IconButton>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

      <List sx={{ px: 1, py: 2 }}>
        {getNavLinks().map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Tooltip key={link.path} title={!open ? link.label : ''} placement="right">
              <ListItem disablePadding sx={{ mb: 1 }}>
                <ListItemButton
                  onClick={() => navigate(link.path)}
                  sx={{
                    borderRadius: 2,
                    py: 1.5,
                    background: isActive ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                    '&:hover': {
                      background: isActive ? 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)' : 'rgba(255,255,255,0.1)',
                      transform: 'translateX(5px)',
                      transition: 'all 0.3s ease'
                    }
                  }}
                >
                  <ListItemIcon sx={{ color: 'white', minWidth: open ? 40 : 'auto' }}>
                    {link.icon}
                  </ListItemIcon>
                  {open && <ListItemText primary={link.label} />}
                </ListItemButton>
              </ListItem>
            </Tooltip>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              fontWeight: 'bold',
              mr: open ? 2 : 0
            }}
          >
            {role?.charAt(0)}
          </Avatar>
          {open && (
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body2" fontWeight="bold">
                {role} User
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                Online
              </Typography>
            </Box>
          )}
        </Box>
        <Tooltip title={!open ? 'Logout' : ''} placement="right">
          <ListItemButton
            onClick={handleLogout}
            sx={{
              borderRadius: 2,
              '&:hover': {
                background: 'rgba(255,0,0,0.2)'
              }
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: open ? 40 : 'auto' }}>
              <Logout />
            </ListItemIcon>
            {open && <ListItemText primary="Logout" />}
          </ListItemButton>
        </Tooltip>
      </Box>
    </Drawer>
  );
}
