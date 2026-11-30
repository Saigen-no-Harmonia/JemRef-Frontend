import { z } from 'zod'
import type { StatusResponse } from '@/types/common'

// MARK: - ヘルパー
export function nullishToUndefined<TSchema extends z.ZodType>(schema: TSchema) {
  return schema.nullish().transform((value) => value ?? undefined)
}

// MARK: - スキーマ
export const StatusResponseSchema = z
  .object({
    status: z.string().optional(),
  })
  .transform((raw): StatusResponse => ({
    status: raw.status,
  }))

export const ErrorResponseSchema = z.object({
  code: z.string().optional(),
  message: z.string().optional(),
})
