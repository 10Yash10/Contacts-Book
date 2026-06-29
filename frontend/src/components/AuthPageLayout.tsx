import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Card,
  Divider,
  Link,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import ContactsIcon from '@mui/icons-material/Contacts';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { motion } from 'framer-motion';

const FEATURES = [
  'Manage contacts from anywhere',
  'Secure server-backed storage',
  'Search, filter, and organize with tags',
];

interface AuthPageLayoutProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkText: string;
  footerLinkTo: string;
  footerState?: { from?: string };
  children: React.ReactNode;
}

function BrandPanel() {
  return (
    <Box
      sx={{
        flex: 1,
        p: { xs: 3, md: 5 },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background: 'linear-gradient(145deg, #1d4ed8 0%, #5b21b6 55%, #7c3aed 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        minHeight: { xs: 180, md: 'auto' },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -80,
          right: -80,
          width: 240,
          height: 240,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.08)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -60,
          left: -40,
          width: 180,
          height: 180,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.06)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Stack spacing={2.5} sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              bgcolor: 'rgba(255,255,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(8px)',
            }}
          >
            <ContactsIcon sx={{ fontSize: 32 }} />
          </Box>

          <Box>
            <Typography variant="h4" fontWeight={800} letterSpacing="-0.03em" gutterBottom>
              Contacts Book
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: 280, lineHeight: 1.6 }}>
              Your personal CRM — simple, fast, and always in sync.
            </Typography>
          </Box>

          <Stack spacing={1.25} sx={{ display: { xs: 'none', md: 'flex' }, pt: 1 }}>
            {FEATURES.map((feature) => (
              <Stack key={feature} direction="row" spacing={1.5} alignItems="center">
                <CheckCircleOutlineIcon sx={{ fontSize: 20, opacity: 0.85 }} />
                <Typography variant="body2" sx={{ opacity: 0.92 }}>
                  {feature}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </motion.div>
    </Box>
  );
}

export function AuthPageLayout({
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLinkTo,
  footerState,
  children,
}: AuthPageLayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box
      sx={{
        minHeight: { xs: 'auto', md: 'calc(100vh - 140px)' },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 1, md: 4 },
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: 920 }}
      >
        <Card
          sx={{
            overflow: 'hidden',
            borderRadius: 4,
            boxShadow: '0 8px 40px rgba(15, 23, 42, 0.12)',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              minHeight: { md: 520 },
            }}
          >
            <BrandPanel />

            <Box
              sx={{
                flex: 1,
                p: { xs: 3, sm: 4, md: 5 },
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                bgcolor: 'background.paper',
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
              >
                <Typography variant="h5" fontWeight={700} letterSpacing="-0.02em" gutterBottom>
                  {title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3.5, lineHeight: 1.6 }}>
                  {subtitle}
                </Typography>

                {children}

                <Divider sx={{ my: 3 }}>
                  <Typography variant="caption" color="text.secondary">
                    {isMobile ? 'or' : 'New here?'}
                  </Typography>
                </Divider>

                <Typography variant="body2" textAlign="center" color="text.secondary">
                  {footerText}{' '}
                  <Link
                    component={RouterLink}
                    to={footerLinkTo}
                    state={footerState}
                    fontWeight={600}
                    underline="hover"
                    sx={{ color: 'primary.main' }}
                  >
                    {footerLinkText}
                  </Link>
                </Typography>
              </motion.div>
            </Box>
          </Box>
        </Card>
      </motion.div>
    </Box>
  );
}
