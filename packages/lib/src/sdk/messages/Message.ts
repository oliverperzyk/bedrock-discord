import type { IMessageResponse } from "../../models/sdk/messages/wire/interfaces/IMessageResponse"
import type { MessageAuthor } from "../../models/sdk/messages/base/types/MessageAuthor"
import type { UserManager } from "../users/UserManager"
import { User } from "../users/User"

/**
 * @summary Copies an immutable JSON value.
 * @description Recursively copies Discord response data before freezing it.
 * @param value - Parsed response value.
 */
function freezeCopy<T>(value: T): T {
    if (value === null || typeof value !== "object") return value
    const copy = Array.isArray(value)
        ? value.map(freezeCopy)
        : Object.fromEntries(Object.entries(value).map(([key, child]: [string, unknown]) => [key, freezeCopy(child)]))
    return Object.freeze(copy) as T
}

/**
 * @summary Discord message snapshot.
 * @description Exposes response data and embedded identities without acquiring message mutation permissions.
 * @example
 * ```ts
 * const message = await channel.messages.fetch(messageId)
 * console.warn(message?.content)
 * ```
 */
class Message {
    /** @summary Wire payload. @description Immutable copy of the Discord response. */
    public readonly data: IMessageResponse
    /** @summary Author identity. @description Distinguishes accounts from webhook display identities. */
    public readonly author: MessageAuthor
    /** @summary Mentioned accounts. @description Profiles supplied by Discord with the message. */
    public readonly mentions: readonly User[]
    /** @summary Referenced message. @description Null means the target was deleted, while undefined means Discord omitted it. */
    public readonly referencedMessage: Message | null | undefined

    /**
     * @summary Hydrates a snapshot.
     * @description Builds embedded account snapshots without requesting the user endpoint.
     * @param users - User manager for embedded accounts.
     * @param data - Discord message response.
     */
    public constructor(users: UserManager, data: IMessageResponse) {
        this.data = freezeCopy(data)
        this.author = Object.freeze(
            data.webhook_id === undefined
                ? { kind: "user", user: new User(users, data.author) }
                : {
                      kind: "webhook",
                      webhookId: data.webhook_id,
                      id: data.author.id,
                      username: data.author.username,
                      avatar: data.author.avatar,
                  },
        )
        this.mentions = Object.freeze((data.mentions ?? []).map((user) => new User(users, user)))
        this.referencedMessage =
            data.referenced_message == null ? data.referenced_message : new Message(users, data.referenced_message)
        Object.freeze(this)
    }

    /**
     * @summary Message ID.
     * @description Identifies this message.
     */
    public get id(): IMessageResponse["id"] {
        return this.data.id
    }

    /**
     * @summary Channel ID.
     * @description Identifies the containing channel or thread.
     */
    public get channelId(): IMessageResponse["channel_id"] {
        return this.data.channel_id
    }

    /**
     * @summary Message content.
     * @description May be redacted by Discord.
     */
    public get content(): IMessageResponse["content"] {
        return this.data.content
    }

    /**
     * @summary Attachment data.
     * @description Contains file metadata supplied by Discord.
     */
    public get attachments(): IMessageResponse["attachments"] {
        return this.data.attachments
    }

    /**
     * @summary Embed data.
     * @description Preserves the embeds from the response.
     */
    public get embeds(): IMessageResponse["embeds"] {
        return this.data.embeds
    }

    /**
     * @summary Component data.
     * @description Contains response components in display order.
     */
    public get components(): IMessageResponse["components"] {
        return this.data.components
    }

    /**
     * @summary Poll data.
     * @description Includes the poll response when supplied.
     */
    public get poll(): IMessageResponse["poll"] {
        return this.data.poll
    }

    /**
     * @summary Message flags.
     * @description Contains the flags bitfield supplied by Discord.
     */
    public get flags(): IMessageResponse["flags"] {
        return this.data.flags
    }

    /**
     * @summary Pin state.
     * @description Reflects the state at hydration time.
     */
    public get pinned(): IMessageResponse["pinned"] {
        return this.data.pinned
    }

    /**
     * @summary Creation timestamp.
     * @description Uses the Discord ISO timestamp.
     */
    public get timestamp(): IMessageResponse["timestamp"] {
        return this.data.timestamp
    }

    /**
     * @summary Edit timestamp.
     * @description Can be null for an unedited message.
     */
    public get editedTimestamp(): IMessageResponse["edited_timestamp"] {
        return this.data.edited_timestamp
    }

    /**
     * @summary Reaction summaries.
     * @description Preserves omission on response shapes such as guild search.
     */
    public get reactions(): IMessageResponse["reactions"] {
        return this.data.reactions
    }

    /**
     * @summary Forwarded message data.
     * @description Discord supplies partial message data for a forward without an account author.
     */
    public get forwardedSnapshots(): IMessageResponse["message_snapshots"] {
        return this.data.message_snapshots
    }

    /**
     * @summary Message reference.
     * @description Carries the source identifiers supplied by Discord.
     */
    public get reference(): IMessageResponse["message_reference"] {
        return this.data.message_reference
    }
}

export { Message }
