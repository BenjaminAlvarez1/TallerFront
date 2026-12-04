import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  fetchIndicatorDetailFromBff,
  fetchIndicatorsFromBff,
} from '../services/bffClient';

const DataContext = createContext(null);

function isAbortError(err) {
  return err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError';
}

export function DataProvider({ children }) {
  const [indicators, setIndicators] = useState([]);
  const [categories, setCategories] = useState([]);
  const [metadata, setMetadata] = useState({
    source: '',
    apiVersion: '',
    fetchedAt: '',
    formattedFetchedAt: '',
    totalCount: 0,
  });
  const [isFallback, setIsFallback] = useState(false);
  const [isSimulatedFallback, setIsSimulatedFallback] = useState(false);
  const [fallbackReason, setFallbackReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [selectedIndicator, setSelectedIndicator] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);

  const listAbortRef = useRef(null);
  const listRequestIdRef = useRef(0);
  const detailAbortRef = useRef(null);
  const detailRequestIdRef = useRef(0);

  const loadIndicators = useCallback(async ({ simulateError = false } = {}) => {
    listAbortRef.current?.abort();
    const controller = new AbortController();
    listAbortRef.current = controller;
    const requestId = ++listRequestIdRef.current;

    setLoading(true);
    setError(null);

    try {
      const response = await fetchIndicatorsFromBff({
        simulateError,
        signal: controller.signal,
      });

      if (listRequestIdRef.current !== requestId) {
        return { ok: false, aborted: true };
      }

      const fallbackActive = Boolean(response.isFallback);
      setIndicators(response.items || []);
      setCategories(response.categories || []);
      setMetadata({
        source: response.source || 'BFF',
        apiVersion: response.apiVersion || '',
        fetchedAt: response.fetchedAt || '',
        formattedFetchedAt: response.formattedFetchedAt || '',
        totalCount: response.totalCount ?? (response.items?.length || 0),
      });
      setIsFallback(fallbackActive);
      setIsSimulatedFallback(Boolean(simulateError && fallbackActive));
      setFallbackReason(response.fallbackReason || '');
      return { ok: true, isFallback: fallbackActive };
    } catch (err) {
      if (isAbortError(err) || listRequestIdRef.current !== requestId) {
        return { ok: false, aborted: true };
      }

      const message =
        err?.response?.data?.message ||
        err?.message ||
        'No se pudo establecer comunicación con el servicio BFF.';
      setError(message);
      return { ok: false, error: message };
    } finally {
      if (listRequestIdRef.current === requestId) {
        setLoading(false);
      }
    }
  }, []);

  const openIndicatorDetail = useCallback(
    async (indicator, { simulateError = false } = {}) => {
      detailAbortRef.current?.abort();
      const controller = new AbortController();
      detailAbortRef.current = controller;
      const requestId = ++detailRequestIdRef.current;

      setSelectedIndicator(indicator);
      setDetailData(null);
      setDetailError(null);
      setDetailLoading(true);

      try {
        const detail = await fetchIndicatorDetailFromBff(indicator.code, {
          simulateError,
          signal: controller.signal,
        });

        if (detailRequestIdRef.current !== requestId) {
          return;
        }

        setDetailData(detail);
      } catch (err) {
        if (isAbortError(err) || detailRequestIdRef.current !== requestId) {
          return;
        }

        setDetailError(
          err?.response?.data?.message ||
            err?.message ||
            'Error al obtener la serie histórica desde el BFF.',
        );
      } finally {
        if (detailRequestIdRef.current === requestId) {
          setDetailLoading(false);
        }
      }
    },
    [],
  );

  const closeIndicatorDetail = useCallback(() => {
    detailRequestIdRef.current += 1;
    detailAbortRef.current?.abort();
    setSelectedIndicator(null);
    setDetailData(null);
    setDetailError(null);
    setDetailLoading(false);
  }, []);

  useEffect(() => {
    loadIndicators();
    return () => {
      listRequestIdRef.current += 1;
      listAbortRef.current?.abort();
      detailRequestIdRef.current += 1;
      detailAbortRef.current?.abort();
    };
  }, [loadIndicators]);

  const value = useMemo(
    () => ({
      indicators,
      categories,
      metadata,
      isFallback,
      isSimulatedFallback,
      fallbackReason,
      loading,
      error,
      refreshIndicators: loadIndicators,
      selectedIndicator,
      detailData,
      detailLoading,
      detailError,
      openIndicatorDetail,
      closeIndicatorDetail,
    }),
    [
      indicators,
      categories,
      metadata,
      isFallback,
      isSimulatedFallback,
      fallbackReason,
      loading,
      error,
      loadIndicators,
      selectedIndicator,
      detailData,
      detailLoading,
      detailError,
      openIndicatorDetail,
      closeIndicatorDetail,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useIndicatorsData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useIndicatorsData debe usarse dentro de un DataProvider.');
  }
  return ctx;
}
