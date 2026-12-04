import {
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { getCategoryColor } from '../constants/categories';

/**
 * Componente Presentacional: Tabla comparativa de indicadores con ordenamiento.
 */
export function DataTable({
  indicators,
  orderBy,
  order,
  onRequestSort,
  onSelect,
}) {
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table sx={{ minWidth: 650 }} aria-label="Tabla de indicadores económicos">
        <TableHead>
          <TableRow sx={{ bgcolor: 'grey.50' }}>
            <TableCell>
              <TableSortLabel
                active={orderBy === 'name'}
                direction={orderBy === 'name' ? order : 'asc'}
                onClick={() => onRequestSort('name')}
              >
                <strong>Indicador</strong>
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={orderBy === 'category'}
                direction={orderBy === 'category' ? order : 'asc'}
                onClick={() => onRequestSort('category')}
              >
                <strong>Categoría</strong>
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <strong>Unidad</strong>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={orderBy === 'rawValue'}
                direction={orderBy === 'rawValue' ? order : 'asc'}
                onClick={() => onRequestSort('rawValue')}
              >
                <strong>Valor Actual</strong>
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">
              <TableSortLabel
                active={orderBy === 'isoDate'}
                direction={orderBy === 'isoDate' ? order : 'asc'}
                onClick={() => onRequestSort('isoDate')}
              >
                <strong>Fecha</strong>
              </TableSortLabel>
            </TableCell>
            <TableCell align="center">
              <strong>Acción</strong>
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {indicators.map((item) => (
            <TableRow key={item.code} hover>
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {item.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Código: {item.code}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  label={item.category}
                  size="small"
                  color={getCategoryColor(item.category)}
                />
              </TableCell>
              <TableCell>
                <Chip label={item.unit} size="small" variant="outlined" />
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {item.formattedValue}
                </Typography>
              </TableCell>
              <TableCell align="center">{item.formattedDate}</TableCell>
              <TableCell align="center">
                <Button
                  size="small"
                  variant="text"
                  startIcon={<VisibilityIcon />}
                  onClick={() => onSelect(item)}
                >
                  Detalle
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
