import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import PublicIcon from '@mui/icons-material/Public';
import ShieldIcon from '@mui/icons-material/Shield';
import { Link as RouterLink } from 'react-router-dom';
import { MemberCard } from '../components/MemberCard';

const GROUP_MEMBERS = [
  {
    name: 'Benjamín Álvarez',
    email: 'benjamin.alvarezd@usm.cl',
    roleLabel: 'Desarrollo Frontend & BFF',
    initials: 'BA',
  },
];

/**
 * Componente Contenedor: Vista de inicio (/) con contextualización del taller e integrantes.
 */
export function HomeContainer() {
  return (
    <div className="container py-4">
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 5 },
          mb: 4,
          borderRadius: 3,
          background: 'linear-gradient(135deg, #0d47a1 0%, #1976d2 100%)',
          color: '#fff',
        }}
      >
        <Stack spacing={2} maxWidth="md">
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              label="Taller Frontend & BFF"
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff' }}
            />
            <Chip
              label="React 19 + MUI + NestJS"
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff' }}
            />
          </Stack>

          <Typography variant="h3" component="h1" sx={{ fontWeight: 700 }}>
            Indicadores Económicos de Chile
          </Typography>

          <Typography variant="h6" sx={{ fontWeight: 400, opacity: 0.92 }}>
            Aplicación SPA desacoplada que consume indicadores financieros oficiales
            mediante una capa intermedia Backend for Frontend (BFF) en NestJS con
            transformación de DTOs, Mapper dedicado y resiliencia ante fallos.
          </Typography>

          <Box sx={{ pt: 1 }}>
            <Button
              component={RouterLink}
              to="/implementacion"
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{
                bgcolor: '#fff',
                color: 'primary.dark',
                fontWeight: 700,
                '&:hover': { bgcolor: 'grey.100' },
              }}
            >
              Ir a la Vista de Implementación
            </Button>
          </Box>
        </Stack>
      </Paper>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                <PublicIcon color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  API Pública Seleccionada
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary">
                <strong>mindicador.cl</strong> provee valores oficiales en tiempo real de
                la UF, UTM, Dólar observado, Euro, IPC, TPM, Imacec, Libra de Cobre y más,
                basados en datos del Banco Central de Chile.
              </Typography>
            </CardContent>
          </Card>
        </div>

        <div className="col-12 col-md-4">
          <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                <ArchitectureIcon color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Función del BFF (NestJS)
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Aísla el frontend de la API externa mediante DTOs separados (
                <code>*ApiDto</code> vs <code>*ClientDto</code>) y un{' '}
                <code>IndicatorsMapper</code> puro que aplana, categoriza y formatea
                monedas y fechas con Dayjs.
              </Typography>
            </CardContent>
          </Card>
        </div>

        <div className="col-12 col-md-4">
          <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                <ShieldIcon color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Resiliencia y Context API
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Si la API externa falla o supera el timeout, el BFF entrega una respuesta
                degradada estructurada sin colapsar. El cliente gestiona el estado global
                mediante <code>DataContext</code> y componentes Container/Presentational.
              </Typography>
            </CardContent>
          </Card>
        </div>
      </div>

      <Divider sx={{ my: 4 }} />

      <Box sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
          Integrante
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Identificación para la entrega individual del Taller de Desarrollo Frontend & BFF.
        </Typography>
      </Box>

      <div className="row g-3">
        {GROUP_MEMBERS.map((member) => (
          <div key={member.name} className="col-12 col-md-6">
            <MemberCard {...member} />
          </div>
        ))}
      </div>
    </div>
  );
}
