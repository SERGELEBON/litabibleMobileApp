import { DEFAULT_API_HOST } from '@litabible/core'
import { useLitabibleContext } from '../context/LitabibleContext'

export function useHost(): string {
  return useLitabibleContext().apiHost ?? DEFAULT_API_HOST
}
