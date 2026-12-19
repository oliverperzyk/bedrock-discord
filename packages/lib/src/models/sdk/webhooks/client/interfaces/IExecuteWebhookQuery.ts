import type { IWebhookMessageQuery } from "./IWebhookMessageQuery"

/**
 * @summary Webhook execution query.
 * @description Uses wait to request a message body instead of an empty acknowledgement.
 */
interface IExecuteWebhookQuery extends IWebhookMessageQuery {
    /**
     * @summary Wait for confirmation.
     * @description True returns the message. False accepts an empty success response.
     */
    readonly wait?: boolean
}

export type { IExecuteWebhookQuery }
