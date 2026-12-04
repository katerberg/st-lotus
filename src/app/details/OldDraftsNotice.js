import React from 'react';
import Typography from '@mui/material/Typography';

export default function OldDraftsNotice({show}) {
  if (!show) {
    return null;
  }

  return (
    <Typography
      color="white"
      sx={{margin: '20px 20px 0'}}
      variant="subtitle1"
    >
      {'This card hasn’t been picked in recent drafts. These stats are from older drafts and are not recent.'}
    </Typography>
  );
}
