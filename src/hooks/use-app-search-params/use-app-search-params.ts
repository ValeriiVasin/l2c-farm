import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { paramsToSearchParams } from './helpers/params-to-search-params';
import { searchParamsToParams } from './helpers/search-params-to-params';
import type { Params } from './types';

interface ParamsOptions {
  preserve?: boolean;
}

interface SetParamsOptions extends ParamsOptions {
  replace?: boolean;
}

export function useAppSearchParams<T extends Params>(config: T) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const [params, setParams] = useState(() => searchParamsToParams(new URLSearchParams(location.search), config));
  const latest = useRef(params);

  // Typing changes the local draft synchronously. Only actual navigation restores it from the URL.
  useEffect(() => {
    if (navigationType === 'REPLACE') return;
    const next = searchParamsToParams(new URLSearchParams(location.search), config);
    latest.current = next;
    setParams(next);
  }, [location.search, navigationType, config]);

  const queryString = (updates: Partial<T> & Params, { preserve = true }: ParamsOptions = {}) =>
    new URLSearchParams(paramsToSearchParams({ params: latest.current, updates, config, preserve })).toString();

  const setSearchParams = (
    updates: Partial<T> & Params,
    { preserve = true, replace = true }: SetParamsOptions = {},
  ) => {
    const query = queryString(updates, { preserve });
    const next = searchParamsToParams(new URLSearchParams(query), config);
    latest.current = next;
    setParams(next);
    navigate(
      { pathname: location.pathname, search: query ? `?${query}` : '', hash: location.hash },
      { replace, preventScrollReset: true },
    );
  };

  const url = (path: string, updates: Partial<T> & Params, options: ParamsOptions = {}) => {
    const query = queryString(updates, options);
    return query ? `${path}?${query}` : path;
  };

  return { searchParams: params, setSearchParams, queryString, url };
}
