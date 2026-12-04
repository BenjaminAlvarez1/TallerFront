import { Card, CardContent, Skeleton, Stack } from '@mui/material';

/**
 * Componente Presentacional: Esqueletos de carga visual mientras el BFF responde.
 */
export function LoadingSkeletons({ count = 6 }) {
  return (
    <div className="row g-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="col-12 col-md-6 col-lg-4">
          <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <Skeleton variant="circular" width={40} height={40} />
                <Stack sx={{ flexGrow: 1 }}>
                  <Skeleton variant="text" width="75%" height={24} />
                  <Skeleton variant="text" width="40%" height={16} />
                </Stack>
              </Stack>
              <Skeleton variant="text" width="55%" height={42} sx={{ mb: 1 }} />
              <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
                <Skeleton variant="rounded" width={95} height={24} />
                <Skeleton variant="rounded" width={70} height={24} />
              </Stack>
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="85%" />
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}
