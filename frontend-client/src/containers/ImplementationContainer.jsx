import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/es';
import {
  Alert,
  AlertTitle,
  Badge,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Snackbar,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';
import RefreshIcon from '@mui/icons-material/Refresh';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import GridViewIcon from '@mui/icons-material/GridView';
import TableRowsIcon from '@mui/icons-material/TableRows';
import ViewAgendaIcon from '@mui/icons-material/ViewAgenda';
import { useIndicatorsData } from '../context/DataContext';
import { DataCard } from '../components/DataCard';
import { DataTable } from '../components/DataTable';
import { IndicatorDetailDialog } from '../components/IndicatorDetailDialog';
import { LoadingSkeletons } from '../components/LoadingSkeletons';

dayjs.extend(relativeTime);
dayjs.locale('es');

/**
 * Componente Contenedor: Orquesta estado global, filtros, ordenamiento,
 * recarga interactiva, feedback visual y vistas presentacionales.
 */
export function ImplementationContainer() {
  const {
    indicators,
    categories,
    metadata,
    isFallback,
    isSimulatedFallback,
    fallbackReason,
    loading,
    error,
    refreshIndicators,
    selectedIndicator,
    detailData,
    detailLoading,
    detailError,
    openIndicatorDetail,
    closeIndicatorDetail,
  } = useIndicatorsData();

  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [viewMode, setViewMode] = useState('both'); // 'cards' | 'table' | 'both'
  const [orderBy, setOrderBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [snackbar, setSnackbar] = useState({
    open: false,
    severity: 'success',
    message: '',
  });

  const activeCategory =
    selectedCategory === 'Todas' || categories.includes(selectedCategory)
      ? selectedCategory
      : 'Todas';

  const relativeUpdatedLabel = useMemo(() => {
    if (!metadata.fetchedAt) return '';
    const parsed = dayjs(metadata.fetchedAt);
    return parsed.isValid() ? parsed.fromNow() : '';
  }, [metadata.fetchedAt]);

  const handleRefresh = async (simulateError = false) => {
    const result = await refreshIndicators({ simulateError });
    if (result?.aborted) {
      return;
    }

    if (!result.ok) {
      setSnackbar({
        open: true,
        severity: 'error',
        message: `Error al recargar: ${result.error}`,
      });
    } else if (result.isFallback) {
      setSnackbar({
        open: true,
        severity: 'warning',
        message: 'BFF respondió en modo degradado (fallback) con datos referenciales.',
      });
    } else {
      setSnackbar({
        open: true,
        severity: 'success',
        message: 'Indicadores económicos actualizados correctamente desde el BFF.',
      });
    }
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const filteredAndSortedIndicators = useMemo(() => {
    const filtered =
      activeCategory === 'Todas'
        ? indicators
        : indicators.filter((item) => item.category === activeCategory);

    return [...filtered].sort((a, b) => {
      const valueA = a[orderBy];
      const valueB = b[orderBy];

      if (typeof valueA === 'number' && typeof valueB === 'number') {
        return order === 'asc' ? valueA - valueB : valueB - valueA;
      }

      return order === 'asc'
        ? String(valueA).localeCompare(String(valueB), 'es')
        : String(valueB).localeCompare(String(valueA), 'es');
    });
  }, [indicators, activeCategory, orderBy, order]);

  const handleSelectIndicator = (item) => {
    openIndicatorDetail(item, { simulateError: isSimulatedFallback });
  };

  return (
    <div className="container py-4">
      {/* Encabezado y controles */}
      <Paper variant="outlined" sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <div className="row align-items-center g-3">
          <div className="col-12 col-lg-7">
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 0.75 }}>
              <Badge
                badgeContent={filteredAndSortedIndicators.length}
                color={isFallback ? 'warning' : 'primary'}
                max={99}
              >
                <AssessmentIcon color="primary" fontSize="large" />
              </Badge>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
                Panel de Indicadores Económicos
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Datos consumidos exclusivamente desde el BFF NestJS (
              <code>GET /api/indicators</code>).
              {metadata.formattedFetchedAt && (
                <>
                  {' '}
                  Última actualización: <strong>{metadata.formattedFetchedAt}</strong>
                  {relativeUpdatedLabel && ` (${relativeUpdatedLabel})`}.
                </>
              )}
            </Typography>
          </div>

          <div className="col-12 col-lg-5">
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              justifyContent={{ lg: 'flex-end' }}
            >
              <Button
                variant="contained"
                onClick={() => handleRefresh(false)}
                disabled={loading}
                startIcon={
                  loading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <RefreshIcon />
                  )
                }
              >
                {loading ? 'Actualizando...' : 'Recargar datos'}
              </Button>

              <Button
                variant="outlined"
                color="warning"
                onClick={() => handleRefresh(true)}
                disabled={loading}
                startIcon={<WarningAmberIcon />}
              >
                Simular Fallback
              </Button>
            </Stack>
          </div>
        </div>

        {/* Filtros de categoría y selector de vista */}
        <Box
          sx={{
            mt: 3,
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              label={`Todas (${indicators.length})`}
              clickable
              color={activeCategory === 'Todas' ? 'primary' : 'default'}
              variant={activeCategory === 'Todas' ? 'filled' : 'outlined'}
              onClick={() => setSelectedCategory('Todas')}
            />
            {categories.map((category) => (
              <Chip
                key={category}
                label={category}
                clickable
                color={activeCategory === category ? 'primary' : 'default'}
                variant={activeCategory === category ? 'filled' : 'outlined'}
                onClick={() => setSelectedCategory(category)}
              />
            ))}
          </Stack>

          <ToggleButtonGroup
            size="small"
            value={viewMode}
            exclusive
            onChange={(_, next) => {
              if (next) setViewMode(next);
            }}
            aria-label="Modo de visualización"
          >
            <ToggleButton value="both" aria-label="Tarjetas y tabla">
              <ViewAgendaIcon fontSize="small" sx={{ mr: 0.5 }} /> Ambos
            </ToggleButton>
            <ToggleButton value="cards" aria-label="Solo tarjetas">
              <GridViewIcon fontSize="small" sx={{ mr: 0.5 }} /> Tarjetas
            </ToggleButton>
            <ToggleButton value="table" aria-label="Solo tabla">
              <TableRowsIcon fontSize="small" sx={{ mr: 0.5 }} /> Tabla
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Paper>

      {/* Alertas de error o modo degradado */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={() => handleRefresh(false)}>
              Reintentar
            </Button>
          }
        >
          <AlertTitle>Error de conexión con el BFF</AlertTitle>
          {error} — Verifica que el servidor NestJS esté ejecutándose en{' '}
          <code>http://localhost:3001</code>.
        </Alert>
      )}

      {!error && isFallback && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <AlertTitle>Modo Resiliente (Fallback Activo)</AlertTitle>
          {fallbackReason ||
            'La API externa no respondió; el BFF entregó datos referenciales degradados.'}
        </Alert>
      )}

      {/* Estado de carga */}
      {loading && <LoadingSkeletons count={6} />}

      {/* Estado vacío explícito */}
      {!loading && !error && filteredAndSortedIndicators.length === 0 && (
        <Paper
          variant="outlined"
          sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            No hay indicadores disponibles para mostrar
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Prueba restablecer el filtro de categoría o recargar los datos desde el BFF.
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center">
            {activeCategory !== 'Todas' && (
              <Button variant="outlined" onClick={() => setSelectedCategory('Todas')}>
                Ver todas las categorías
              </Button>
            )}
            <Button variant="contained" onClick={() => handleRefresh(false)}>
              Recargar datos
            </Button>
          </Stack>
        </Paper>
      )}

      {/* Contenido principal: Tarjetas (Bootstrap Grid) y Tabla MUI */}
      {!loading && !error && filteredAndSortedIndicators.length > 0 && (
        <Stack spacing={4}>
          {(viewMode === 'cards' || viewMode === 'both') && (
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Vista de Tarjetas ({filteredAndSortedIndicators.length})
              </Typography>
              <div className="row g-3">
                {filteredAndSortedIndicators.map((indicator) => (
                  <div key={indicator.code} className="col-12 col-md-6 col-lg-4">
                    <DataCard
                      indicator={indicator}
                      onSelect={handleSelectIndicator}
                    />
                  </div>
                ))}
              </div>
            </Box>
          )}

          {(viewMode === 'table' || viewMode === 'both') && (
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Tabla Comparativa
              </Typography>
              <DataTable
                indicators={filteredAndSortedIndicators}
                orderBy={orderBy}
                order={order}
                onRequestSort={handleRequestSort}
                onSelect={handleSelectIndicator}
              />
            </Box>
          )}
        </Stack>
      )}

      {/* Modal de detalle extendido */}
      <IndicatorDetailDialog
        open={Boolean(selectedIndicator)}
        indicator={selectedIndicator}
        detailData={detailData}
        loading={detailLoading}
        error={detailError}
        onClose={closeIndicatorDetail}
      />

      {/* Feedback flotante Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
