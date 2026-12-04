import {
  Avatar,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { getCategoryAvatarBg, getCategoryColor } from '../constants/categories';

/**
 * Componente Presentacional: Tarjeta individual de un indicador económico.
 */
export function DataCard({ indicator, onSelect }) {
  const chipColor = getCategoryColor(indicator.category);
  const avatarBg = getCategoryAvatarBg(indicator.category);

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
    >
      <CardHeader
        disableTypography
        avatar={
          <Avatar
            sx={{
              bgcolor: avatarBg,
              fontSize: '0.85rem',
              fontWeight: 700,
            }}
          >
            {indicator.shortLabel}
          </Avatar>
        }
        title={
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700 }}>
            {indicator.name}
          </Typography>
        }
        subheader={
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
            <CalendarTodayIcon sx={{ fontSize: 13 }} />
            <Typography variant="caption" color="text.secondary">
              {indicator.formattedDate}
            </Typography>
          </Stack>
        }
      />

      <CardContent sx={{ flexGrow: 1, pt: 0 }}>
        <Typography
          variant="h4"
          component="div"
          sx={{ fontWeight: 700, color: 'text.primary', mb: 1.5 }}
        >
          {indicator.formattedValue}
        </Typography>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
          <Chip label={indicator.category} size="small" color={chipColor} />
          <Chip label={indicator.unit} size="small" variant="outlined" />
        </Stack>

        <Typography variant="body2" color="text.secondary">
          {indicator.description}
        </Typography>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, pt: 0 }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<InfoOutlinedIcon />}
          onClick={() => onSelect(indicator)}
          fullWidth
        >
          Ver detalle e historial
        </Button>
      </CardActions>
    </Card>
  );
}
