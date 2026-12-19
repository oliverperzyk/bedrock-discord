import type { IWebhookMessageQuery } from "./IWebhookMessageQuery"

/**
 * @summary Webhook execution query.
 * @description Uses wait to request a message body instead of an empty acknowledgement.
 */
interface IExecuteWebhookQuery extends IWebhookMessageQuery {
    readonly wait?: boolean
}

export type { IExecuteWebhookQuery }
