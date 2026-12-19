import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import type { IMessageResponse } from "../../../models/sdk/messages/wire/interfaces/IMessageResponse"
import { Routes } from "../../globals/Routes"
import { Message } from "../Message"
import { GuildMessageManager } from "./GuildMessageManager"

/**
 * @summary Announcement channel message operations.
 * @description Supports publishing messages to followers.
 * @example
 * ```ts
 * await announcement.messages.crosspost(messageId)
 * ```
 */
class AnnouncementMessageManager extends GuildMessageManager {
    /**
     * @summary Publishes an announcement.
     * @description Returns a new snapshot when Discord accepts the crosspost.
     * @param id - Announcement message snowflake.
     */
    public async crosspost(id: Snowflake): Promise<Message | null> {
        const response = await this.client.post<IMessageResponse>(
            Routes.getChannelMessages(this.channelId, `${id}/crosspost`),
            undefined,
        )
        if (!response.success) return null
        this.invalidate(id)
        return new Message(this.users, response.data)
    }
}

export { AnnouncementMessageManager }
