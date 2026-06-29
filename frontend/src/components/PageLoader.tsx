import { Box, CircularProgress } from '@mui/material';

export function PageLoader() {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        py: 10,
      }}
      aria-label="Loading page"
    >
      <CircularProgress />
    </Box>
  );
}
