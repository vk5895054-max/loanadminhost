import React from 'react';
import { CircularProgress, Box, Typography } from '@mui/material';

export const LoadingScreen = ({ message = 'Loading data from server...' }) => {
  return (
    <Box className="flex flex-col items-center justify-center py-20 px-4">
      <CircularProgress size={38} thickness={4} sx={{ color: '#2563eb' }} />
      <Typography variant="body2" className="text-slate-500 mt-4 font-medium">
        {message}
      </Typography>
    </Box>
  );
};

export default LoadingScreen;
