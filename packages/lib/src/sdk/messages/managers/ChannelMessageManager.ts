import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import type { IResourceFetchOptions } from "../../../models/sdk/client/interfaces/IResourceFetchOptions"
import type { IMessageResponse } from "../../../models/sdk/messages/wire/interfaces/IMessageResponse"
import type { DiscordRestClient } from "../../client/DiscordRestClient"
import { UserManager } from "../../users/UserManager"
import { Routes } from "../../globals/Routes"
import { Message } from "../Message"
import { serializeMessagePayload } from "../../../internal/messages/serializeMessagePayload"
import type { IMessageCreateOptions } from "../../../models/sdk/messages/client/interfaces/IMessageCreateOptions"
import type { IMessageEditOptions } from "../../../models/sdk/messages/client/interfaces/IMessageEditOptions"
import type { IMessageListOptions } from "../../../models/sdk/messages/client/interfaces/IMessageListOptions"
import type { IMessageReplyOptions } from "../../../models/sdk/messages/client/interfaces/IMessageReplyOptions"

/**
 * @summary Channel-scoped message operations.
 * @description Uses the authenticated client of the owning channel.
 * @example
 * ```ts
 * const message = await channel.messages.send({ content: "Hello" })
 * ```
 */
class ChannelMessageManager {
    /** @summary Embedded user resolver. @description Uses the same REST client as the channel. */
    protected readonly users: UserManager

    /**
     * @summary Scopes operations to a channel.
     * @description Uses the supplied client for authenticated requests and caching.
     * @param client - Owning Discord client.
     * @param channelId - ID of the channel or thread.
     */
    public constructor(
        protected readonly client: DiscordRestClient,
        public readonly channelId: Snowflake,
    ) {
        this.users = new UserManager(client)
    }

    /**
     * @summary Fetches one message.
     * @description Uses the client cache unless bypassed.
     * @param id - Message snowflake.
     * @param options - Cache and force options.
     */
    public fetch(id: Snowflake, options: IResourceFetchOptions = {}): Promise<Message | null> {
        const url = Routes.getChannelMessages(this.channelId, id)
        return this.client.fetchResource(
            url,
            async () => {
                const response = await this.client.get<IMessageResponse>(url)
                return response.success ? new Message(this.users, response.data) : null
            },
            options,
        )
    }

    /**
     * @summary Lists channel history.
     * @description Returns one page in Discord response order.
     * @param options - Exclusive message cursor and page size.
     */
    public async list(options: IMessageListOptions = {}): Promise<readonly Message[] | null> {
        const { before, after, around, limit } = options
        if ([before, after, around].filter((cursor) => cursor !== undefined).length > 1) {
            throw new TypeError("Pass at most one message cursor.")
        }
        const query: Record<string, string | number> = {}
        if (before !== undefined) query.before = before
        if (after !== undefined) query.after = after
        if (around !== undefined) query.around = around
        if (limit !== undefined) {
            if (!Number.isInteger(limit) || limit < 1 || limit > 100)
                throw new RangeError("Message page size must be 1–100.")
            query.limit = limit
        }
        const response = await this.client.get<IMessageResponse[]>(Routes.getChannelMessages(this.channelId, "", query))
        return response.success ? response.data.map((message) => new Message(this.users, message)) : null
    }

    /**
     * @summary Sends a channel message.
     * @description Serializes builders and uses multipart when files are supplied.
     * @param options - Message creation fields and files.
     */
    public send(options: IMessageCreateOptions): Promise<Message | null> {
        return this.write("send", { ...options }, options.files)
    }

    /**
     * @summary Replies to a message.
     * @description The reference targets a message in this channel and suppresses the author ping by default.
     * @param id - Referenced message snowflake.
     * @param options - Reply body and reference controls.
     */
    public reply(id: Snowflake, options: IMessageReplyOptions): Promise<Message | null> {
        const { mentionAuthor = false, failIfNotExists = true, ...message } = options
        return this.write(
            "send",
            {
                ...message,
                allowedMentions: { ...message.allowedMentions, repliedUser: mentionAuthor },
                message_reference: { message_id: id, fail_if_not_exists: failIfNotExists },
            },
            message.files,
        )
    }

    /**
     * @summary Edits a channel message.
     * @description Returns the updated snapshot after invalidating the cached item.
     * @param id - Message snowflake.
     * @param options - Changes and any files to upload.
     */
    public edit(id: Snowflake, options: IMessageEditOptions): Promise<Message | null> {
        return this.write("edit", { ...options }, options.files, id)
    }

    /**
     * @summary Deletes a message.
     * @description Evicts its cached snapshot on success.
     * @param id - Message snowflake.
     * @param reason - Optional audit-log reason.
     */
    public async delete(id: Snowflake, reason?: string): Promise<boolean> {
        const response = await this.client.delete(Routes.getChannelMessages(this.channelId, id), reason)
        if (response.success) this.invalidate(id)
        return response.success
    }

    /**
     * @summary Evicts cached message and channel data.
     * @description Also clears guild channel lists that can contain old channel metadata.
     * @param id - Changed message ID.
     */
    protected invalidate(id: Snowflake): void {
        this.client.invalidateResource(Routes.getChannelMessages(this.channelId, id))
        this.client.invalidateResource(Routes.getChannel(this.channelId))
        this.client.invalidateGuildChannelLists()
    }

    /**
     * @summary Writes the message payload.
     * @description Chooses JSON or named file parts and returns hydrated response data.
     * @param endpoint - Channel create or edit contract.
     * @param options - Message fields.
     * @param files - Files supplied for this request.
     * @param id - Existing message snowflake for edits.
     */
    private async write(
        endpoint: "send" | "edit",
        options: Readonly<Record<string, unknown>>,
        files: IMessageEditOptions["files"] = [],
        id?: Snowflake,
    ): Promise<Message | null> {
        const body = serializeMessagePayload(options, endpoint, files)
        const url = Routes.getChannelMessages(this.channelId, id)
        const response =
            files.length > 0
                ? await this.client.uploadMultipart<IMessageResponse>(
                      url,
                      { payload_json: JSON.stringify(body) },
                      files.map((file, index) => ({ ...file, name: `files[${index}]` })),
                      undefined,
                      endpoint === "send" ? "POST" : "PATCH",
                  )
                : endpoint === "send"
                  ? await this.client.post<IMessageResponse>(url, body)
                  : await this.client.patch<IMessageResponse>(url, body)
        if (!response.success) return null
        this.invalidate(response.data.id)
        return new Message(this.users, response.data)
    }
}

export { ChannelMessageManager }
