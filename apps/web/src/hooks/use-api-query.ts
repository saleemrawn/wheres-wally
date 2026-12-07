import { useEffect, useState } from "react";
import { type TError, getError } from "../utils/error";

interface ApiQueryState<T> {
  data: T;
  isLoading: boolean;
  error: TError | null;
}

// Fetches once on mount. Pass a stable function (e.g. a service export):
// a new function on every render would refetch on every render.
const useApiQuery = <T>(
  query: () => Promise<T>,
  initialData: T,
): ApiQueryState<T> => {
  const [state, setState] = useState<ApiQueryState<T>>({
    data: initialData,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isCurrent = true;

    query().then(
      (data) => {
        if (isCurrent) setState({ data, isLoading: false, error: null });
      },
      (e: unknown) => {
        if (isCurrent) {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: getError(e),
          }));
        }
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [query]);

  return state;
};

export { useApiQuery };
