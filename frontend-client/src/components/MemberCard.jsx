import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import BadgeIcon from '@mui/icons-material/Badge';
import EmailIcon from '@mui/icons-material/Email';

/**
 * Componente Presentacional: Tarjeta de identificación de integrante del grupo.
 */
export function MemberCard({ name, rolUsm, email, roleLabel, initials }) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 2,
        transition: 'box-shadow 0.2s ease',
        '&:hover': { boxShadow: 3 },
      }}
    >
      <CardContent>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar
            sx={{
              width: 52,
              height: 52,
              bgcolor: 'primary.main',
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              {name}
            </Typography>
            <Chip
              label={roleLabel}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ mt: 0.5 }}
            />
          </Box>
        </Stack>

        {(rolUsm || email) && (
          <Stack spacing={1} sx={{ mt: 2 }}>
            {rolUsm && (
              <Stack direction="row" spacing={1} alignItems="center">
                <BadgeIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  <strong>Rol USM:</strong> {rolUsm}
                </Typography>
              </Stack>
            )}
            {email && (
              <Stack direction="row" spacing={1} alignItems="center">
                <EmailIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  <strong>Correo:</strong> {email}
                </Typography>
              </Stack>
            )}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}
