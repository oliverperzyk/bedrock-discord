import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import { SnowflakeManager } from "../../data/SnowflakeManager"
import { Routes } from "../../globals/Routes"
import { ChannelMessageManager } from "./ChannelMessageManager"

/**
 * @summary Guild channel message operations.
 * @description Adds guild moderation to the common channel message API.
 * @example
 * ```ts
 * await channel.messages.bulkDelete(messageIds, "Remove spam")
 * ```
 */
class GuildMessageManager extends ChannelMessageManager {
    /**
     * @summary Removes reactions from a guild message.
     * @description Discord requires message moderation permission.
     * @param id - Message snowflake.
     * @param emoji - Unicode emoji or custom name:id.
     * @param userId - Account whose reaction is removed.
     */
    public async removeUserReaction(id: Snowflake, emoji: string, userId: Snowflake): Promise<boolean> {
        const response = await this.client.delete(
            Routes.getChannelMessages(this.channelId, `${id}/reactions/${encodeURIComponent(emoji)}/${userId}`),
        )
        if (response.success) this.invalidate(id)
        return response.success
    }

    /**
     * @summary Removes reactions from a guild message.
     * @description Discord requires message moderation permission.
     * @param id - Message snowflake.
     */
    public async clearReactions(id: Snowflake): Promise<boolean> {
        const response = await this.client.delete(Routes.getChannelMessages(this.channelId, `${id}/reactions`))
        if (response.success) this.invalidate(id)
        return response.success
    }

    /**
     * @summary Removes reactions from a guild message.
     * @description Discord requires message moderation permission.
     * @param id - Message snowflake.
     * @param emoji - Unicode emoji or custom name:id.
     */
    public async clearEmojiReactions(id: Snowflake, emoji: string): Promise<boolean> {
        const response = await this.client.delete(
            Routes.getChannelMessages(this.channelId, `${id}/reactions/${encodeURIComponent(emoji)}`),
        )
        if (response.success) this.invalidate(id)
        return response.success
    }

    /**
     * @summary Deletes a batch of guild messages.
     * @description Discord accepts 2–100 unique recent messages in one request.
     * @param ids - Message snowflakes from this channel.
     * @param reason - Optional audit-log reason.
     */
    public async bulkDelete(ids: readonly Snowflake[], reason?: string): Promise<boolean> {
        if (ids.length < 2 || ids.length > 100 || new Set(ids).size !== ids.length) {
            throw new RangeError("Bulk deletion requires 2–100 unique messages.")
        }
        const oldest = BigInt(Date.now() - 14 * 24 * 60 * 60 * 1000 - 1420070400000)
        if (ids.some((id) => !SnowflakeManager.isSnowflake(id) || BigInt(id) >> 22n < oldest)) {
            throw new RangeError("Bulk deletion requires valid messages younger than two weeks.")
        }
        const response = await this.client.post(
            Routes.getChannelMessages(this.channelId, "bulk-delete"),
            { messages: ids },
            reason,
        )
        if (response.success) {
            for (const id of ids) this.invalidate(id)
        }
        return response.success
    }
}

export { GuildMessageManager }
