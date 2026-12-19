/**
 * @summary Message snapshots.
 * @description Hydrated messages, author identity and Discord response data.
 */
export { Message } from "./Message"
export { MessageFlags } from "../../models/sdk/messages/base/enums/MessageFlags"
export type { MessageAuthor } from "../../models/sdk/messages/base/types/MessageAuthor"
export type { IMessageResponse } from "../../models/sdk/messages/wire/interfaces/IMessageResponse"

/**
 * @summary Channel message operations.
 * @description Channel-scoped managers and their request and pagination contracts.
 */
export { ChannelMessageManager } from "./managers/ChannelMessageManager"
export { GuildMessageManager } from "./managers/GuildMessageManager"
export { AnnouncementMessageManager } from "./managers/AnnouncementMessageManager"
export type { IAllowedMentions } from "../../models/sdk/messages/client/interfaces/IAllowedMentions"
export type { IMessageCreateOptions } from "../../models/sdk/messages/client/interfaces/IMessageCreateOptions"
export type { IMessageEditOptions } from "../../models/sdk/messages/client/interfaces/IMessageEditOptions"
export type { IMessageListOptions } from "../../models/sdk/messages/client/interfaces/IMessageListOptions"
export type { IMessageReplyOptions } from "../../models/sdk/messages/client/interfaces/IMessageReplyOptions"
export type { IMessagePinListOptions } from "../../models/sdk/messages/client/interfaces/IMessagePinListOptions"
export type { IMessagePinPage } from "../../models/sdk/messages/client/interfaces/IMessagePinPage"
export type { IReactionUserListOptions } from "../../models/sdk/messages/client/interfaces/IReactionUserListOptions"

/**
 * @summary Guild message search.
 * @description Search queries and grouped result or pending-index responses.
 */
export { GuildMessageSearchManager } from "./managers/GuildMessageSearchManager"
export type { IMessageSearchOptions } from "../../models/sdk/messages/client/interfaces/IMessageSearchOptions"
export type { MessageSearchResult } from "../../models/sdk/messages/client/types/MessageSearchResult"

/**
 * @summary Webhook message options.
 * @description Token-route query parameters and webhook payloads.
 */
export type { IEditWebhookMessagePayload } from "../../models/sdk/webhooks/client/interfaces/IEditWebhookMessagePayload"
export type { IExecuteWebhookMessagePayload } from "../../models/sdk/webhooks/client/interfaces/IExecuteWebhookMessagePayload"
export type { IExecuteWebhookQuery } from "../../models/sdk/webhooks/client/interfaces/IExecuteWebhookQuery"
export type { IWebhookMessageQuery } from "../../models/sdk/webhooks/client/interfaces/IWebhookMessageQuery"
