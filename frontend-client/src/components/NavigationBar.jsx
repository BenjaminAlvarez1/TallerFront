import {
  AppBar,
  Box,
  Button,
  Chip,
  Toolbar,
  Typography,
} from '@mui/material';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import HomeIcon from '@mui/icons-material/Home';
import DashboardIcon from '@mui/icons-material/Dashboard';
import { Link as RouterLink, useLocation } from 'react-router-dom';

/**
 * Componente Presentacional: Barra de navegación principal (AppBar de MUI).
 */
export function NavigationBar() {
  const { pathname } = useLocation();

  return (
    <AppBar position="sticky" elevation={1} color="primary">
      <Toolbar className="container">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1 }}>
          <ShowChartIcon />
          <Typography
            variant="h6"
            component={RouterLink}
            to="/"
            sx={{
              color: 'inherit',
              textDecoration: 'none',
              fontWeight: 700,
              letterSpacing: 0.2,
            }}
          >
            ChileEcon BFF
          </Typography>
          <Chip
            label="React 19 + NestJS"
            size="small"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              bgcolor: 'rgba(255,255,255,0.18)',
              color: '#fff',
              fontWeight: 500,
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            component={RouterLink}
            to="/"
            color="inherit"
            startIcon={<HomeIcon />}
            variant={pathname === '/' ? 'outlined' : 'text'}
            sx={{
              borderColor: 'rgba(255,255,255,0.6)',
              textTransform: 'none',
              fontWeight: pathname === '/' ? 700 : 400,
            }}
          >
            Inicio
          </Button>
          <Button
            component={RouterLink}
            to="/implementacion"
            color="inherit"
            startIcon={<DashboardIcon />}
            variant={pathname === '/implementacion' ? 'outlined' : 'text'}
            sx={{
              borderColor: 'rgba(255,255,255,0.6)',
              textTransform: 'none',
              fontWeight: pathname === '/implementacion' ? 700 : 400,
            }}
          >
            Implementación
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
