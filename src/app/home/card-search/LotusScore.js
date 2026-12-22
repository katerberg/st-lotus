import PropTypes from 'prop-types';
import React, {useState} from 'react';
import {styled} from '@mui/system';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InfoIcon from '@mui/icons-material/Info';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Popover from '@mui/material/Popover';

const StatTypography = styled(Typography)({
  margin: '0 8px',
  display: 'inline-block',
});

export default function LotusScore({lotusScore}) {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getStatColor = (lotusScore) => {
    if (lotusScore > 98) {
      return 'primary.main';
    }
    if (lotusScore > 50) {
      return 'white';
    }
    if (lotusScore > 10) {
      return 'warning.main';
    }
    return 'error.main';
  };

  return (
    <Grid alignItems="center"
      container
      justifyContent={{md: 'start', xs: 'center'}}
      sx={{
        marginBottom: {xs: 0, sm: '20px'},
      }}
    >
      <Typography
        color="white"
        sx={{display: 'inline-block'}}
      >
        <Button endIcon={<InfoIcon />}
          onClick={handleClick}
        >
          {'Lotus Score'}
        </Button>
        <Popover
          anchorEl={anchorEl}
          anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
          onClose={handleClose}
          open={Boolean(anchorEl)}
        >
        <Box sx={{maxWidth: 420, p: 2}}>
          <Typography paragraph>
            {'A card’s Lotus Score indicates how early and how often it is taken in VRD drafts. Higher is better, up to 100.'}
          </Typography>
          <Typography paragraph>
            {'Lotus Score = (376 − adjusted pick) ÷ 376 × 100'}
          </Typography>
          <Typography paragraph>
            {'Adjusted pick is the card’s average pick across every draft it was legal for, counting each draft where it went untaken as pick 376.'}
          </Typography>
          <Typography>
            {'Recent stats use drafts from the last two years. Scores below 0 are shown as 0.'}
          </Typography>
        </Box>
      </Popover>
      </Typography>
      <StatTypography
        component="p"
        sx={{color: getStatColor(lotusScore)}}
        variant="h3"
      >{Number.parseFloat(Math.round((lotusScore < 0 ? 0 : lotusScore) * 10) / 10).toFixed(1)}</StatTypography>
    </Grid>
  );
}

LotusScore.propTypes = {
  lotusScore: PropTypes.number,
};
