import type { Snowflake } from "../../models/sdk/data/snowflakes/types/Snowflake"
import type { ISticker } from "../../models/sdk/stickers/base/interfaces/ISticker"
import type { IStickerFile } from "../../models/sdk/stickers/client/interfaces/IStickerFile"
import type { StickerMultipartUploader } from "../../models/sdk/stickers/client/types/StickerMultipartUploader"
import type { IMultipartFile } from "../../models/sdk/client/interfaces/IMultipartFile"
import type { MultipartRequestUploader } from "../../models/sdk/client/types/MultipartRequestUploader"
import type { HttpHeader } from "@minecraft/server-net"
import { HttpClient } from "../../internal/clients/HttpClient"
import type { IRequestResponse } from "../../models/internal/clients/http/interfaces/IRequestResponse"
import type { IResourceFetchOptions } from "../../models/sdk/client/interfaces/IResourceFetchOptions"

/**
 * @summary Authenticated Discord REST client.
 * @description Owns a bot token and resource caches while delegating JSON requests to the Bedrock HTTP transport.
 * @example
 * ```ts
 * const client = new DiscordRestClient().setToken("bot-token")
 * const sticker = await Sticker.fetch(client, stickerId)
 * ```
 */
class DiscordRestClient {
    /**
     * @summary Configured Discord API version.
     * @description Defaults to v10 and determines the version segment used in request URLs.
     */
    private internalVersion: number = 10

    /**
     * @summary Bot credentials.
     * @description Stored on this client and used only to construct authenticated request headers.
     */
    private token: string | null = null

    /**
     * @summary Resource cache.
     * @description Shared by resources using this client, never by separate clients.
     */
    private readonly resources = new Map<string, unknown>()

    /**
     * @summary Cache generation.
     * @description Prevents requests started before invalidation from restoring stale entries.
     */
    private generation = 0

    /**
     * @summary Binary upload transport.
     * @description Optional adapter for multipart files unsupported by the Bedrock HTTP string-body API.
     */
    private multipartUploader: StickerMultipartUploader | null = null

    /**
     * @summary Multipart transport for named Discord form parts.
     * @description Used by endpoints that send multiple or custom-named file fields.
     */
    private multipartRequestUploader: MultipartRequestUploader | null = null

    /**
     * @summary Gets the configured Discord API version.
     * @description New requests use this version in the Discord REST URL.
     */
    public get version(): number {
        return this.internalVersion
    }

    /**
     * @summary Sets the Discord API version.
     * @description Switching versions invalidates cached resources and pending cache writes.
     * @param version - Positive integer API version.
     * @returns This client for chaining.
     */
    public setVersion(version: number): this {
        if (!Number.isSafeInteger(version) || version < 1)
            throw new RangeError("Discord API version must be a positive integer.")
        if (this.internalVersion !== version) {
            this.internalVersion = version
            this.invalidateCache()
        }
        return this
    }

    /**
     * @summary Configures binary sticker uploads.
     * @description The adapter owns multipart encoding and delivery; normal JSON routes still use HttpClient.
     * @param uploader - Transport that sends the file bytes without conversion to a string.
     * @returns This client for chaining.
     */
    public setMultipartUploader(uploader: StickerMultipartUploader): this {
        if (typeof uploader !== "function") throw new TypeError("Multipart uploader must be a function.")
        this.multipartUploader = uploader
        return this
    }

    /**
     * @summary Sends a sticker upload.
     * @description Requires an upload adapter; passes separate form fields and exact file bytes without JSON serialization.
     * @param url - Guild sticker creation URL.
     * @param fields - Name, description and tags form fields.
     * @param file - File metadata and binary contents.
     * @param reason - Optional audit reason.
     * @returns Upload response; adapter exceptions become failed response envelopes.
     */
    public async uploadSticker(
        url: string,
        fields: Readonly<Record<string, string>>,
        file: IStickerFile,
        reason?: string,
    ): Promise<IRequestResponse<ISticker>> {
        const headers = this.getHeaders(reason)
        if (this.multipartUploader === null)
            throw new TypeError(
                "Configure a multipart upload adapter with DiscordRestClient.setMultipartUploader before creating stickers.",
            )
        try {
            return await this.multipartUploader({ url: this.withVersion(url), method: "POST", headers, fields, file })
        } catch (error: unknown) {
            return { success: false, statusCode: 0, headers: [], error }
        }
    }

    /**
     * @summary Configures multipart requests with named file parts.
     * @description The adapter handles multipart encoding for operations such as forum posts and CSV channel invites.
     * @param uploader - Transport for the complete multipart request.
     * @returns This client for chaining.
     */
    public setMultipartRequestUploader(uploader: MultipartRequestUploader): this {
        if (typeof uploader !== "function") throw new TypeError("Multipart uploader must be a function.")
        this.multipartRequestUploader = uploader
        return this
    }

    /**
     * @summary Sends a Discord multipart request.
     * @description Passes unencoded form fields and exact file bytes to the configured transport.
     * @param url - Discord API URL.
     * @param fields - Text parts required by the endpoint.
     * @param files - Binary parts and their form field names.
     * @param reason - Optional audit reason.
     * @param method - HTTP method supported by the endpoint.
     * @param authentication - Bot header or webhook URL credentials.
     * @returns Discord's response envelope or an adapter failure.
     */
    public async uploadMultipart<D>(
        url: string,
        fields: Readonly<Record<string, string>>,
        files: readonly IMultipartFile[],
        reason?: string,
        method: "POST" | "PATCH" = "POST",
        authentication: "bot" | "webhook" = "bot",
    ): Promise<IRequestResponse<D>> {
        const headers = authentication === "bot" ? this.getHeaders(reason) : []
        if (this.multipartRequestUploader === null)
            throw new TypeError(
                "Configure a multipart upload adapter with DiscordRestClient.setMultipartRequestUploader first.",
            )
        try {
            const response = await this.multipartRequestUploader({
                url: this.withVersion(url),
                method,
                headers,
                fields,
                files,
            })
            return response as IRequestResponse<D>
        } catch (error: unknown) {
            return { success: false, statusCode: 0, headers: [], error }
        }
    }

    /**
     * @summary Configures authentication.
     * @description Accepts a raw bot token or a Bot-prefixed token; changing credentials clears cached resources.
     * @param token - Discord bot token.
     * @returns This client for chaining.
     */
    public setToken(token: string): this {
        if (typeof token !== "string") throw new TypeError("Bot token must be a string.")
        const normalized = token.replace(/^Bot\s+/i, "").trim()
        if (!normalized || /\s/.test(normalized))
            throw new TypeError("Bot token must be nonempty and contain no whitespace.")
        if (this.token !== normalized) {
            this.token = normalized
            this.invalidateCache()
        }
        return this
    }

    /**
     * @summary Builds authenticated headers.
     * @description Requires a configured token and encodes an optional audit reason for Discord.
     * @param reason - Human-readable audit log reason.
     * @returns Headers ready for the HTTP transport.
     */
    public getHeaders(reason?: string): HttpHeader[] {
        if (this.token === null) throw new TypeError("Configure a bot token with DiscordRestClient.setToken first.")
        const headers: HttpHeader[] = [{ key: "Authorization", value: `Bot ${this.token}` }]
        if (reason !== undefined) {
            if (typeof reason !== "string") throw new TypeError("Audit reason must be a string.")
            headers.push({ key: "X-Audit-Log-Reason", value: encodeURIComponent(reason) })
        }
        return headers
    }

    /**
     * @summary Fetches a JSON resource.
     * @description Authentication is added per request without modifying global HttpClient state.
     * @param url - Discord API URL.
     * @returns Transport response including success or failure.
     */
    public get<D>(url: string): Promise<IRequestResponse<D>> {
        return this.request<D>("get", url)
    }

    /**
     * @summary Creates a JSON resource.
     * @description Sends an authenticated POST through the existing transport.
     * @param url - Discord API URL.
     * @param body - JSON payload.
     * @param reason - Optional audit reason.
     * @returns Transport response including success or failure.
     */
    public post<D>(url: string, body: unknown, reason?: string): Promise<IRequestResponse<D>> {
        return this.request<D>("post", url, body, reason)
    }

    /**
     * @summary Updates a JSON resource.
     * @description Sends an authenticated PATCH with an optional audit header.
     * @param url - Discord API URL.
     * @param body - JSON payload.
     * @param reason - Optional audit reason.
     * @returns Transport response including success or failure.
     */
    public patch<D>(url: string, body: unknown, reason?: string): Promise<IRequestResponse<D>> {
        return this.request<D>("patch", url, body, reason)
    }

    /**
     * @summary Sends an authenticated PUT request.
     * @description Supports JSON updates and bodyless membership operations with empty success responses.
     * @param url - Discord API URL.
     * @param body - Optional JSON payload.
     * @param reason - Optional audit reason.
     */
    public put<D = unknown>(url: string, body?: unknown, reason?: string): Promise<IRequestResponse<D>> {
        return this.request<D>("put", url, body, reason)
    }

    /**
     * @summary Deletes a resource.
     * @description Preserves successful responses with empty bodies, including HTTP 204.
     * @param url - Discord API URL.
     * @param reason - Optional audit reason.
     * @returns Transport response including success or failure.
     */
    public delete(url: string, reason?: string): Promise<IRequestResponse> {
        return this.request("delete", url, undefined, reason)
    }

    /**
     * @summary Loads a client-cached resource.
     * @description Stores successful non-null results only; force skips reads and cache=false skips both reads and writes.
     * @param key - API URL identifying the resource.
     * @param load - Resource loader returning null on transport failure.
     * @param options - Cache controls.
     * @returns Cached or loaded resource, or null on failure.
     */
    public async fetchResource<T>(
        key: string,
        load: () => Promise<T | null>,
        options: IResourceFetchOptions = {},
    ): Promise<T | null> {
        this.getHeaders()
        const cache = options.cache ?? true
        if (cache && !options.force && this.resources.has(key)) return this.resources.get(key) as T
        const generation = this.generation
        const value = await load()
        if (cache && value !== null && generation === this.generation) this.resources.set(key, value)
        return value
    }

    /**
     * @summary Invalidates resource entries.
     * @description Removes URLs starting with a prefix, or all entries when called without a prefix.
     * @param prefix - Resource URL prefix to invalidate.
     */
    public invalidateCache(prefix: string = ""): void {
        this.generation++
        for (const key of this.resources.keys()) {
            if (key.startsWith(prefix)) this.resources.delete(key)
        }
    }

    /**
     * @summary Invalidates a resource and its query variants.
     * @description Leaves sibling resources cached and blocks earlier pending writes.
     * @param url - Canonical URL without query parameters
     */
    public invalidateResource(url: string): void {
        this.generation++
        for (const key of this.resources.keys()) {
            if (key === url || key.startsWith(`${url}?`)) this.resources.delete(key)
        }
    }

    /**
     * @summary Invalidates guild channel collections.
     * @description Handles channel mutations whose payload does not include a guild ID.
     */
    public invalidateGuildChannelLists(): void {
        this.generation++
        for (const key of this.resources.keys()) {
            if (/\/guilds\/\d+\/channels(?:\?|$)/.test(key)) this.resources.delete(key)
        }
    }

    /**
     * @summary Invalidates cached channel items for one guild.
     * @description Includes unscoped channel snapshots because their guild membership cannot be determined locally.
     * @param guildId - Guild whose channel items changed.
     */
    public invalidateGuildChannelItems(guildId: Snowflake): void {
        this.generation++
        for (const [key, resource] of this.resources) {
            if (!/\/channels\/\d+(?:\?|$)/.test(key)) continue
            const owner = (resource as { readonly guildId?: Snowflake }).guildId
            if (owner === undefined || owner === guildId) this.resources.delete(key)
        }
    }

    /**
     * @summary Delegates a JSON request.
     * @description Local configuration errors throw; transport exceptions become failed response envelopes.
     * @param method - HTTP operation to invoke on the Bedrock transport.
     * @param url - Discord API URL.
     * @param body - Optional JSON payload.
     * @param reason - Optional audit log reason.
     */
    private async request<D>(
        method: "get" | "post" | "patch" | "put" | "delete",
        url: string,
        body?: unknown,
        reason?: string,
    ): Promise<IRequestResponse<D>> {
        const headers = this.getHeaders(reason)
        if (body !== undefined) headers.push({ key: "Content-Type", value: "application/json" })
        try {
            return await HttpClient[method]<D>(this.withVersion(url), headers, { body })
        } catch (error: unknown) {
            return { success: false, statusCode: 0, headers: [], error }
        }
    }

    /**
     * @summary Applies the configured API version to a Discord REST URL.
     * @description Preserves the resource path and query string.
     */
    private withVersion(url: string): string {
        return url.replace(/^(https:\/\/discord\.com\/api)\/v\d+(?=[/?#]|$)/, `$1/v${this.version}`)
    }
}

export { DiscordRestClient }
