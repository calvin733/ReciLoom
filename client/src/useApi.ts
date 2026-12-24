import { useEffect, useState } from 'react'
import { api, ApiError } from './api.ts'

type State<T> = {
  path: string
  data?: T
  error?: ApiError
}

export function useApi<T>(path: string) {
  const [state, setState] = useState<State<T>>({ path })

  useEffect(() => {
    let ignore = false
    api<T>(path)
      .then((data) => {
        if (!ignore) setState({ path, data })
      })
      .catch((error: unknown) => {
        if (ignore) return
        const apiError =
          error instanceof ApiError ? error : new ApiError(0, "Can't reach the server.")
        setState({ path, error: apiError })
      })
    return () => {
      ignore = true
    }
  }, [path])

  if (state.path !== path) return { data: undefined, error: undefined }
  return { data: state.data, error: state.error }
}
