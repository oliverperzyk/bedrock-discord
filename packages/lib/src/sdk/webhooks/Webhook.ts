import type { IExecuteWebhookQuery } from "../../models/sdk/webhooks/client/interfaces/IExecuteWebhookQuery"
import type { IExecuteWebhookMessagePayload } from "../../models/sdk/webhooks/client/interfaces/IExecuteWebhookMessagePayload"
import { HttpClient } from "../../internal/clients/HttpClient"
import { CacheManager } from "../../data/CacheManager"
import type { IRequestResponse } from "../../models/internal/clients/http/interfaces/IRequestResponse"
import type { Snowflake } from "../../models/sdk/data/snowflakes/types/Snowflake"
import type { IMessageResponse } from "../../models/sdk/messages/wire/interfaces/IMessageResponse"
import { DiscordRestClient } from "../client/DiscordRestClient"
import { UserManager } from "../users/UserManager"
import { Message } from "../messages/Message"
import { MessagePayloadSerializer } from "../../internal/messages/MessagePayloadSerializer"
import { WebhookType } from "../../models/sdk/webhooks/client/enums/WebhookType"
import type { IEditWebhookMessagePayload } from "../../models/sdk/webhooks/client/interfaces/IEditWebhookMessagePayload"
import type { IModifyWebhookPayload } from "../../models/sdk/webhooks/client/interfaces/IModifyWebhookPayload"
import type { IWebhook } from "../../models/sdk/webhooks/client/interfaces/IWebhook"
import type { IWebhookMessageQuery } from "../../models/sdk/webhooks/client/interfaces/IWebhookMessageQuery"
import { ImageDataManager } from "../data/ImageDataManager"
import { Routes } from "../globals/Routes"

/**
 * @summary Represents a Discord webhook.
 * @description A webhook uses its own URL credentials to access messages it created.
 * @example
 * ```ts
 * const webhook = new Webhook(webhookUrl)
 * const message = await webhook.getMessage(messageId, { threadId })
 * ```
 */
class Webhook {
    /**
     * @summary Cache for webhooks.
     * @description Stores webhooks fetched or updated via with-token endpoints, keyed by webhook URI.
     */
    private static readonly WEBHOOK_CACHE: CacheManager = new CacheManager("webhooks")

    /**
     * @summary Cache for webhook messages.
     * @description Stores wire messages in a credential-specific namespace with thread-aware keys.
     */
    private readonly messageCache: CacheManager

    /** @summary Cache generation. @description Prevents pending reads from restoring messages after mutation. */
    private static messageGeneration = 0

    /** @summary Embedded user resolver. @description Associates account snapshots with this instance's optional client. */
    private readonly users: UserManager

    /**
     * @summary Regular expression to validate a Discord webhook URI.
     * @description The regular expression is used to validate a Discord webhook URI.
     */
    private static readonly WEBHOOK_URI_REGEXP: Readonly<RegExp> =
        /^https:\/\/(canary\.|ptb\.)?discord\.com\/api\/webhooks\/\d{17,20}\/[A-Za-z0-9_-]{60,70}$/

    /**
     * @summary Validates a Discord webhook URI.
     * @description Validates a Discord webhook URI by parsing it and checking if it matches the regular expression.
     * @param uri - The URI to validate.
     * @returns True if the URI is a valid Discord webhook URI, false otherwise.
     */
    public static isValidUri(uri: string | URL): uri is URL {
        try {
            const parsedUri: string = uri instanceof URL ? uri.toString() : uri
            return this.WEBHOOK_URI_REGEXP.test(parsedUri)
        } catch {
            return false
        }
    }

    /**
     * @summary The endpoint of the webhook.
     * @description The endpoint of the webhook is the URL that is used to send messages to the webhook.
     */
    public readonly uri: string

    /**
     * @summary Internal snowflake identifier of the webhook.
     * @description Internal snowflake identifier of the webhook, used to allow user to make more detailed requests about the webhook.
     */
    private internalId: Snowflake | null = null

    /**
     * @summary Internal token of the webhook.
     * @description Internal token of the webhook, used to allow user to make more detailed requests about the webhook.
     */
    private internalToken: string | null = null

    /**
     * @summary Creates a new webhook.
     * @description Creates an instance of a Discord webhook, that is in demand for sending messages to a channel.
     * @param uri - Endpoint of the webhook.
     * @param client - Optional REST client for upload adapters and trusted bot-side cache invalidation.
     * @remarks This does not verify whenever the webhook is valid, use {@link Webhook.isValid} to verify it.
     */
    public constructor(
        uri: string | URL,
        private readonly client: DiscordRestClient = new DiscordRestClient(),
    ) {
        if (!Webhook.isValidUri(uri)) throw new URIError("Invalid webhook URI while initializing Webhook instance.")
        this.uri = uri instanceof URL ? uri.toString() : uri
        this.messageCache = new CacheManager(`webhook-messages:${this.uri}`)
        this.users = new UserManager(client)
    }

    /**
     * @summary Checks if the webhook is valid.
     * @description Checks if the webhook is valid by making a request to the webhook endpoint and checking if the response is successful.
     * @param cache - Whenever to use the cache to check if the webhook is valid.
     * @returns Whenever the webhook is valid.
     */
    public async isValid(cache: boolean = true): Promise<boolean> {
        try {
            const webhook: IWebhook<false> | null = await this.getWebhook(cache)
            return webhook !== null
        } catch {
            return false
        }
    }

    /**
     * @summary Gets the webhook.
     * @description Gets the webhook by making a request to the webhook endpoint and checking if the response is successful.
     * @param cache - Whenever to use the cache to get the webhook.
     * @returns The webhook, or `null` if the webhook is not found.
     */
    public async getWebhook(cache: boolean = true): Promise<IWebhook<false> | null> {
        try {
            const cachedWebhook: IWebhook<false> | null | undefined = cache
                ? Webhook.WEBHOOK_CACHE.get<IWebhook<false> | null>(this.uri)
                : undefined
            if (cache && cachedWebhook !== undefined) return cachedWebhook
            const response: IRequestResponse<IWebhook<false>> = await HttpClient.get(this.uri)
            if (response.success) {
                const webhook: IWebhook<false> = response.data
                if (cache) Webhook.WEBHOOK_CACHE.set(this.uri, webhook)
                return webhook
            }

            Webhook.WEBHOOK_CACHE.set(this.uri, null)
            return null
        } catch {
            return null
        }
    }

    /**
     * @summary Gets the detailed webhook.
     * @description Fetches the webhook with its token. Discord omits the creator from token-based responses.
     * @param cache - Whenever to use the cache to get the detailed webhook.
     * @returns The detailed webhook, or `null` if the detailed webhook is not found.
     */
    public async getDetailedWebhook(cache: boolean = true): Promise<IWebhook<false> | null> {
        try {
            if (this.internalId === null) {
                const baseWebhook: IWebhook<false> | null = await this.getWebhook(cache)
                if (baseWebhook === null) return null
                this.internalId = baseWebhook.id
                this.internalToken = baseWebhook.type === WebhookType.INCOMING ? baseWebhook.token! : null
            }

            const cachedDetailedWebhook: IWebhook<false> | null | undefined = cache
                ? Webhook.WEBHOOK_CACHE.get<IWebhook<false> | null>(this.uri)
                : undefined
            if (cache && cachedDetailedWebhook !== undefined) return cachedDetailedWebhook
            if (this.internalToken !== null) {
                const response: IRequestResponse<IWebhook<false>> = await HttpClient.get<IWebhook<false>>(
                    Routes.getWebhookWithToken(this.internalId, this.internalToken),
                )
                if (response.success) {
                    const detailedWebhook: IWebhook<false> = response.data
                    if (cache) Webhook.WEBHOOK_CACHE.set(this.uri, detailedWebhook)
                    return detailedWebhook
                }
            }

            return null
        } catch {
            return null
        }
    }

    /**
     * @summary Gets the id of the webhook.
     * @description Gets the id of the webhook by making a request to the webhook endpoint and checking if the response is successful.
     * @returns The id of the webhook, or `null` if the id is not found.
     */
    public async getId(): Promise<Snowflake | null> {
        try {
            if (this.internalId !== null) return this.internalId
            const webhook: IWebhook<false> | null = await this.getWebhook()
            if (webhook === null) return null
            this.internalId = webhook.id
            return webhook.id
        } catch {
            return null
        }
    }

    /**
     * @summary Gets the token of the webhook.
     * @description Gets the token of the webhook by making a request to the webhook endpoint and checking if the response is successful.
     * @returns The token of the webhook, or `null` if the token is not found.
     */
    public async getToken(): Promise<string | null> {
        try {
            if (this.internalToken !== null) return this.internalToken
            const webhook: IWebhook<false> | null = await this.getWebhook()
            if (webhook === null || webhook.type !== WebhookType.INCOMING) return null
            this.internalToken = webhook.token ?? null
            return this.internalToken
        } catch {
            return null
        }
    }

    /**
     * @summary Modifies the webhook with its token.
     * @description Calls `PATCH /webhooks/{webhook.id}/{webhook.token}`. Does not accept `channel_id`. Avatar strings must be Discord image data.
     * @param payload - Optional name and avatar to update.
     * @returns The updated webhook, or `null` if the request failed.
     */
    public async modify(payload: IModifyWebhookPayload): Promise<IWebhook<false> | null> {
        try {
            if (
                payload.avatar !== undefined &&
                payload.avatar !== null &&
                !ImageDataManager.isImageData(payload.avatar)
            ) {
                throw new TypeError("Webhook avatar must be Discord image data or null.")
            }

            const credentials: { id: Snowflake; token: string } | null = await this.resolveCredentials()
            if (credentials === null) return null

            const body: Record<string, unknown> = {}
            if (payload.name !== undefined) body.name = payload.name
            if (payload.avatar !== undefined) body.avatar = payload.avatar

            const response: IRequestResponse<IWebhook<false>> = await HttpClient.patch<IWebhook<false>>(
                Routes.getWebhookWithToken(credentials.id, credentials.token),
                undefined,
                { body },
            )
            if (!response.success) return null

            Webhook.WEBHOOK_CACHE.set(this.uri, response.data)
            return response.data
        } catch (error: unknown) {
            if (error instanceof TypeError) throw error
            return null
        }
    }

    /**
     * @summary Deletes the webhook with its token.
     * @description Calls `DELETE /webhooks/{webhook.id}/{webhook.token}` and clears the local cache entry on success.
     * @returns `true` if the webhook was deleted, otherwise `false`.
     */
    public async delete(): Promise<boolean> {
        try {
            const credentials: { id: Snowflake; token: string } | null = await this.resolveCredentials()
            if (credentials === null) return false

            const response: IRequestResponse = await HttpClient.delete(
                Routes.getWebhookWithToken(credentials.id, credentials.token),
            )
            if (!response.success) return false

            Webhook.WEBHOOK_CACHE.delete(this.uri)
            Webhook.messageGeneration++
            this.messageCache.clear()
            this.internalId = null
            this.internalToken = null
            return true
        } catch {
            return false
        }
    }

    /**
     * @summary Gets a previously sent webhook message.
     * @description Calls `GET /webhooks/{webhook.id}/{webhook.token}/messages/{message.id}`. Uses this webhook’s message cache when enabled.
     * @param messageId - Snowflake of the message created by this webhook.
     * @param query - Optional thread id when the message is in a thread.
     * @param cache - Whether to read from and write to the message cache. Defaults to `true`.
     * @returns The message, or `null` if the request failed.
     */
    public async getMessage(
        messageId: Snowflake,
        query: IWebhookMessageQuery = {},
        cache: boolean = true,
    ): Promise<Message | null> {
        try {
            const cacheKey: string = this.messageCacheKey(messageId, query.threadId)
            const cachedMessage = cache ? this.messageCache.get<IMessageResponse>(cacheKey) : undefined
            if (cachedMessage !== undefined) return new Message(this.users, cachedMessage)

            const generation = Webhook.messageGeneration
            const credentials = await this.resolveCredentials()
            if (credentials === null) return null
            const response = await HttpClient.get<IMessageResponse>(
                Routes.getWebhookMessage(credentials.id, credentials.token, messageId, { thread_id: query.threadId }),
            )
            if (!response.success) return null
            const message = new Message(this.users, response.data)
            if (cache && generation === Webhook.messageGeneration) this.messageCache.set(cacheKey, message.data)
            return message
        } catch {
            return null
        }
    }

    /**
     * @summary Edits a previously sent webhook message.
     * @description Calls `PATCH /webhooks/{webhook.id}/{webhook.token}/messages/{message.id}` with JSON or multipart. Replaces the cached result on success.
     * @param messageId - Snowflake of the message created by this webhook.
     * @param payload - Fields to update; every field is optional and nullable.
     * @param query - Optional thread id and `with_components` flag.
     * @returns The updated message, or `null` if the request failed.
     */
    public async editMessage(
        messageId: Snowflake,
        payload: IEditWebhookMessagePayload,
        query: IWebhookMessageQuery = {},
    ): Promise<Message | null> {
        try {
            const credentials: { id: Snowflake; token: string } | null = await this.resolveCredentials()
            if (credentials === null) return null

            const generation = Webhook.messageGeneration
            const files = payload.files ?? []
            const body = MessagePayloadSerializer.serialize({ ...payload }, "webhookEdit", files)
            const url = Routes.getWebhookMessage(credentials.id, credentials.token, messageId, {
                thread_id: query.threadId,
                with_components: query.withComponents,
            })
            const response =
                files.length > 0
                    ? await this.client.uploadMultipart<IMessageResponse>(
                          url,
                          { payload_json: JSON.stringify(body) },
                          files.map((file, index) => ({ ...file, name: `files[${index}]` })),
                          undefined,
                          "PATCH",
                          "webhook",
                      )
                    : await HttpClient.patch<IMessageResponse>(url, undefined, { body })
            if (!response.success) return null

            const message = new Message(this.users, response.data)
            const key = this.messageCacheKey(messageId, query.threadId)
            if (generation === Webhook.messageGeneration++) this.messageCache.set(key, message.data)
            else this.messageCache.delete(key)
            this.client.invalidateResource(Routes.getChannelMessages(message.channelId, message.id))
            return message
        } catch {
            return null
        }
    }

    /**
     * @summary Deletes a previously sent webhook message.
     * @description Calls `DELETE /webhooks/{webhook.id}/{webhook.token}/messages/{message.id}` and removes the matching message cache entry on success.
     * @param messageId - Snowflake of the message created by this webhook.
     * @param query - Optional thread id when the message is in a thread.
     * @returns `true` if the message was deleted, otherwise `false`.
     */
    public async deleteMessage(messageId: Snowflake, query: IWebhookMessageQuery = {}): Promise<boolean> {
        try {
            const credentials: { id: Snowflake; token: string } | null = await this.resolveCredentials()
            if (credentials === null) return false

            const response: IRequestResponse = await HttpClient.delete(
                Routes.getWebhookMessage(credentials.id, credentials.token, messageId, {
                    thread_id: query.threadId,
                }),
            )
            if (!response.success) return false

            Webhook.messageGeneration++
            const key = this.messageCacheKey(messageId, query.threadId)
            const channelId =
                query.threadId ?? this.messageCache.get<IMessageResponse>(key)?.channel_id ?? this.cachedChannelId()
            this.messageCache.delete(key)
            if (channelId != null) {
                this.client.invalidateResource(Routes.getChannelMessages(channelId, messageId))
                this.client.invalidateResource(Routes.getChannel(channelId))
                this.client.invalidateGuildChannelLists()
            }
            return true
        } catch {
            return false
        }
    }

    /**
     * @summary Executes this webhook.
     * @description Waits for a snapshot of the created message.
     * @param payload - Message fields, builders and optional files.
     * @param query - Thread context, component handling and wait preference.
     */
    public execute(
        payload: IExecuteWebhookMessagePayload,
        query: IExecuteWebhookQuery & { readonly wait: true },
    ): Promise<Message | null>

    /**
     * @summary Executes this webhook.
     * @description Reports whether Discord accepted execution without a response body.
     * @param payload - Message fields, builders and optional files.
     * @param query - Thread context, component handling and wait preference.
     */
    public execute(
        payload: IExecuteWebhookMessagePayload,
        query?: IExecuteWebhookQuery & { readonly wait?: false },
    ): Promise<boolean>

    /**
     * @summary Executes this webhook.
     * @description The wait flag determines the result shape.
     * @param payload - Message fields, builders and optional files.
     * @param query - Thread context, component handling and wait preference.
     */
    public execute(
        payload: IExecuteWebhookMessagePayload,
        query: IExecuteWebhookQuery,
    ): Promise<Message | boolean | null>

    /**
     * @summary Executes this webhook.
     * @description Uses token authentication and handles JSON or multipart execution.
     * @param payload - Message fields, builders and optional files.
     * @param query - Thread context, component handling and wait preference.
     */
    public async execute(
        payload: IExecuteWebhookMessagePayload,
        query: IExecuteWebhookQuery = {},
    ): Promise<Message | boolean | null> {
        const failure = query.wait ? null : false
        try {
            if (query.threadId !== undefined && payload.threadName !== undefined) return failure
            const credentials = await this.resolveCredentials()
            if (credentials === null) return failure
            const generation = Webhook.messageGeneration
            const url = new URL(Routes.getWebhookWithToken(credentials.id, credentials.token))
            if (query.wait !== undefined) url.searchParams.set("wait", String(query.wait))
            if (query.threadId !== undefined) url.searchParams.set("thread_id", query.threadId)
            if (query.withComponents !== undefined)
                url.searchParams.set("with_components", String(query.withComponents))
            const files = payload.files ?? []
            const body = MessagePayloadSerializer.serialize({ ...payload }, "execute", files)
            const response =
                files.length > 0
                    ? await this.client.uploadMultipart<IMessageResponse>(
                          url.toString(),
                          { payload_json: JSON.stringify(body) },
                          files.map((file, index) => ({ ...file, name: `files[${index}]` })),
                          undefined,
                          "POST",
                          "webhook",
                      )
                    : await HttpClient.post<IMessageResponse>(url.toString(), undefined, { body })
            if (!response.success) return failure
            const channelId = query.threadId ?? this.cachedChannelId()
            if (channelId != null) this.client.invalidateResource(Routes.getChannel(channelId))
            this.client.invalidateGuildChannelLists()
            if (!query.wait) return true
            const message = new Message(this.users, response.data)
            const threadId = query.threadId ?? (payload.threadName === undefined ? undefined : message.channelId)
            if (generation === Webhook.messageGeneration) {
                this.messageCache.set(this.messageCacheKey(message.id, threadId), message.data)
            }
            this.client.invalidateResource(Routes.getChannel(message.channelId))
            return message
        } catch {
            return failure
        }
    }

    /**
     * @summary Resolves webhook id and token for with-token routes.
     * @description Uses cached credentials when present, otherwise loads them via {@link Webhook.getId} and {@link Webhook.getToken}.
     * @returns The id and token pair, or `null` when either is unavailable.
     */
    private async resolveCredentials(): Promise<{ id: Snowflake; token: string } | null> {
        const id: Snowflake | null = await this.getId()
        const token: string | null = await this.getToken()
        if (id === null || token === null) return null
        return { id, token }
    }

    /**
     * @summary Finds the webhook’s cached channel.
     * @description Reads the Discord wire name while accepting the existing public metadata shape.
     */
    private cachedChannelId(): Snowflake | null | undefined {
        const data = Webhook.WEBHOOK_CACHE.get<IWebhook<false> & { readonly channel_id?: Snowflake | null }>(this.uri)
        return data?.channel_id ?? data?.channelId
    }

    /**
     * @summary Builds a message cache key.
     * @description Separates thread-scoped results inside the credential-specific cache.
     * @param messageId - Snowflake of the message.
     * @param threadId - Optional thread snowflake from the query.
     * @returns The cache key string.
     */
    private messageCacheKey(messageId: Snowflake, threadId?: Snowflake): string {
        return `${messageId}:${threadId ?? ""}`
    }
}

export { Webhook }
