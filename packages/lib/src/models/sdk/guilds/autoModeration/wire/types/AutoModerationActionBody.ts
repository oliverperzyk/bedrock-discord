import type { Snowflake } from "../../../../data/snowflakes/types/Snowflake"
import type { AutoModerationActionType } from "../../base/enums/AutoModerationActionType"

/**
 * @summary A Discord Auto Moderation action object.
 * @description Associates each wire action type with its own snake_case metadata.
 */
type AutoModerationActionBody =
    | {
          readonly type: AutoModerationActionType.BlockMessage
          readonly metadata?: { readonly custom_message?: string | null }
      }
    | {
          readonly type: AutoModerationActionType.SendAlertMessage
          readonly metadata: { readonly channel_id: Snowflake }
      }
    | { readonly type: AutoModerationActionType.Timeout; readonly metadata: { readonly duration_seconds: number } }
    | {
          readonly type: AutoModerationActionType.BlockMemberInteraction
          readonly metadata?: Readonly<Record<string, never>>
      }

export type { AutoModerationActionBody }
