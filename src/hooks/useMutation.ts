
import { useState, useCallback } from 'react';

type MutationFn<TData, TVariables> = (variables: TVariables) => Promise<TData>;

interface UseMutationOptions<TData, TVariables> {
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: unknown, variables: TVariables) => void;
}

export const useMutation = <TData = any, TVariables = any>(
  mutationFn: MutationFn<TData, TVariables>,
  options: UseMutationOptions<TData, TVariables> = {}
) => {
  const [data, setData] = useState<TData | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const mutate = useCallback(async (variables: TVariables) => {
    setIsLoading(true);
    setError(null);
    setIsSuccess(false);
    setIsError(false);

    try {
      const result = await mutationFn(variables);
      setData(result);
      setIsSuccess(true);
      if (options.onSuccess) {
        options.onSuccess(result, variables);
      }
      return result;
    } catch (err) {
      setError(err);
      setIsError(true);
      if (options.onError) {
        options.onError(err, variables);
      }
    } finally {
      setIsLoading(false);
    }
  }, [mutationFn, options]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
    setIsSuccess(false);
    setIsError(false);
  }, []);

  return {
    mutate,
    data,
    error,
    isLoading,
    isSuccess,
    isError,
    reset
  };
};
