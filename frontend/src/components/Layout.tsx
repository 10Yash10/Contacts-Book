import { Outlet, Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Typography,
  useScrollTrigger,
} from '@mui/material';
import ContactsIcon from '@mui/icons-material/Contacts';
import AddIcon from '@mui/icons-material/Add';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';

function ElevationScroll({ children }: { children: React.ReactElement }) {
  const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 0 });

  return (
    <AppBar
      position="sticky"
      elevation={trigger ? 2 : 0}
      sx={{
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      {children}
    </AppBar>
  );
}

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const logout = useAuthStore((s) => s.logout);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  const handleAddClick = () => {
    if (isAuthenticated) {
      navigate('/contacts/new');
    } else {
      navigate('/login', { state: { from: '/contacts/new' } });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <ElevationScroll>
        <Toolbar sx={{ gap: 1 }}>
          <ContactsIcon color="primary" />
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{
              flexGrow: 1,
              textDecoration: 'none',
              color: 'inherit',
              fontWeight: 700,
            }}
          >
            Contacts Book
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center">
            {isAuthenticated ? (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                  {user?.username}
                </Typography>
                <Button
                  size="small"
                  color="inherit"
                  startIcon={<LogoutIcon />}
                  onClick={handleLogout}
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button
                size="small"
                component={RouterLink}
                to="/login"
                startIcon={<LoginIcon />}
                sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
              >
                Sign in
              </Button>
            )}

            <IconButton
              onClick={handleAddClick}
              color="primary"
              aria-label="Add contact"
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': { bgcolor: 'primary.dark' },
              }}
            >
              <AddIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </ElevationScroll>
      <Container
        maxWidth={isAuthPage ? 'md' : 'lg'}
        sx={{ py: isAuthPage ? { xs: 1, md: 2 } : { xs: 2, md: 4 } }}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </Container>
    </Box>
  );
}
