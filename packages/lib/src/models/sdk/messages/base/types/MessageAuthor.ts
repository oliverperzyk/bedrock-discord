import type { User } from "../../../../../sdk/users/User"
import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Message author identity.
 * @description Represents a Discord account or the display identity supplied by a webhook.
 */
type MessageAuthor =
    | { readonly kind: "user"; readonly user: User }
    | {
          readonly kind: "webhook"
          readonly webhookId: Snowflake
          readonly id: Snowflake
          readonly username?: string
          readonly avatar?: string | null
      }

export type { MessageAuthor }
