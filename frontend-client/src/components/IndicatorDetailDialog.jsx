import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { getCategoryColor } from '../constants/categories';

/**
 * Componente Presentacional: Diálogo modal con información extendida e historial del indicador.
 */
export function IndicatorDetailDialog({
  open,
  indicator,
  detailData,
  loading,
  error,
  onClose,
}) {
  if (!indicator) {
    return null;
  }

  const categoryColor = getCategoryColor(indicator.category);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle component="div" sx={{ pb: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
            {indicator.name}
          </Typography>
          <Chip label={indicator.shortLabel} color="primary" size="small" />
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              VALOR ACTUAL ({indicator.formattedDate})
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
              {indicator.formattedValue}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip label={indicator.category} size="small" color={categoryColor} />
              <Chip label={`Unidad: ${indicator.unit}`} size="small" variant="outlined" />
            </Stack>
          </Box>

          <Typography variant="body2" color="text.secondary">
            {indicator.description}
          </Typography>

          <Divider />

          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Serie Histórica Reciente (vía BFF)
          </Typography>

          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress size={32} />
            </Box>
          )}

          {error && <Alert severity="error">{error}</Alert>}

          {!loading && detailData?.isFallback && (
            <Alert severity="warning">
              {detailData.fallbackReason ||
                'Historial en modo degradado por indisponibilidad de la API externa.'}
            </Alert>
          )}

          {!loading && detailData?.history?.length > 0 && (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <strong>Fecha</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Valor</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {detailData.history.map((point, index) => (
                    <TableRow key={`${point.isoDate}-${index}`}>
                      <TableCell>{point.formattedDate}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {point.formattedValue}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} variant="contained">
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
