import type { Snowflake } from "../../../../data/snowflakes/types/Snowflake"
import type { AutoModerationActionType } from "../enums/AutoModerationActionType"

/**
 * @summary An Auto Moderation action.
 * @description The action type selects its metadata. Alert and timeout actions require their respective parameters.
 */
type AutoModerationAction =
    | {
          readonly type: AutoModerationActionType.BlockMessage
          /**
           * @summary Optional block explanation.
           * @description Includes a nullable custom message of up to 150 characters.
           */
          readonly metadata?: {
              readonly customMessage?: string | null
              readonly channelId?: never
              readonly durationSeconds?: never
          }
      }
    | {
          readonly type: AutoModerationActionType.SendAlertMessage
          /**
           * @summary Alert destination.
           * @description Identifies an existing Discord channel where alerts will be posted.
           */
          readonly metadata: {
              readonly channelId: Snowflake
              readonly customMessage?: never
              readonly durationSeconds?: never
          }
      }
    | {
          readonly type: AutoModerationActionType.Timeout
          /**
           * @summary Timeout duration.
           * @description Sets the timeout in whole seconds, up to 2419200.
           */
          readonly metadata: {
              readonly durationSeconds: number
              readonly customMessage?: never
              readonly channelId?: never
          }
      }
    | {
          readonly type: AutoModerationActionType.BlockMemberInteraction
          /**
           * @summary No additional parameters.
           * @description Discord defines no metadata fields for this action.
           */
          readonly metadata?: never
      }

export type { AutoModerationAction }
