import type { IMessageCreateOptions } from "../../../messages/client/interfaces/IMessageCreateOptions"
import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Webhook execution payload.
 * @description Supports identity overrides and optional creation of a forum or media thread.
 */
interface IExecuteWebhookMessagePayload extends Omit<IMessageCreateOptions, "stickerIds" | "nonce" | "enforceNonce"> {
    /**
     * @summary Webhook display name.
     * @description Overrides the webhook’s configured name for this execution.
     */
    readonly username?: string
    /**
     * @summary Webhook avatar URL.
     * @description Overrides the webhook’s configured avatar for this execution.
     */
    readonly avatarUrl?: string
    /**
     * @summary New thread name.
     * @description Creates a forum or media thread instead of posting into an existing one.
     */
    readonly threadName?: string
    /**
     * @summary Post tags.
     * @description Applies parent channel tag IDs to the newly created thread.
     */
    readonly appliedTags?: readonly Snowflake[]
}

export type { IExecuteWebhookMessagePayload }
