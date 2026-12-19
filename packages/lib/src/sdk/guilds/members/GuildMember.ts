import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import type { IResourceFetchOptions } from "../../../models/sdk/client/interfaces/IResourceFetchOptions"
import type { IGuildMember } from "../../../models/sdk/guilds/members/interfaces/IGuildMember"
import type { IGuildMemberEditOptions } from "../../../models/sdk/guilds/client/interfaces/IGuildMemberEditOptions"
import type { GuildMemberManager } from "./GuildMemberManager"
import { GuildMemberRoleManager } from "./GuildMemberRoleManager"
import { BaseUser } from "../../users/BaseUser"
import type { User } from "../../users/User"
import { UserManager } from "../../users/UserManager"

/**
 * @summary A guild member snapshot.
 * @description Exposes data from one response and delegates REST operations to the owning guild manager.
 * @example
 * ```ts
 * const snapshot = await guild.members.fetch(id)
 * const updated = await snapshot?.refresh()
 * ```
 */
class GuildMember extends BaseUser {
    /**
     * @summary Member role assignments.
     * @description Provides the snapshot role IDs and actions scoped to this member.
     */
    public readonly roles: GuildMemberRoleManager

    /**
     * @summary Embedded account snapshot.
     * @description Available when Discord includes an identifiable user in the member payload.
     */
    public readonly user: User | undefined

    /**
     * @summary Account lookup manager.
     * @description Resolves profile data and performs explicit user fetches through the member's REST client.
     */
    private readonly users: UserManager

    /**
     * @summary Creates a guild member snapshot.
     * @description Associates the payload with the guild manager that performs its requests.
     * @param manager - Manager that loaded this snapshot
     * @param data - Discord payload for this snapshot
     * @param id - User ID from the response or the member route
     */
    public constructor(
        private readonly manager: GuildMemberManager,
        public readonly data: IGuildMember,
        id: Snowflake,
    ) {
        const users = new UserManager(manager.client)
        const user = data.user?.id === id ? (users.resolve(data.user) ?? undefined) : undefined
        super(id, user?.data)
        this.users = users
        this.user = user
        this.roles = new GuildMemberRoleManager(this, manager)
    }

    /**
     * @summary Owning guild ID.
     * @description Identifies the guild used by all item operations.
     */
    public get guildId(): Snowflake {
        return this.manager.guildId
    }

    /**
     * @summary Snapshot nick.
     * @description Exposes the nick field from the loaded Discord payload.
     */
    public get nick(): IGuildMember["nick"] {
        return this.data.nick
    }

    /**
     * @summary Guild avatar hash.
     * @description Exposes the member's guild-specific avatar when Discord supplies it.
     */
    public get guildAvatar(): IGuildMember["avatar"] {
        return this.data.avatar
    }

    /**
     * @summary Guild banner hash.
     * @description Exposes the member's guild-specific banner when Discord supplies it.
     */
    public get guildBanner(): IGuildMember["banner"] {
        return this.data.banner
    }

    /**
     * @summary Best available guild display name.
     * @description Prefers the guild nickname and falls back to the account display name.
     */
    public override get displayName(): string | undefined {
        return this.nick ?? super.displayName
    }

    /**
     * @summary Fetches the member's account profile.
     * @description Looks up the account by ID even if the member response omitted the embedded user.
     * @param options - Cache and refresh controls for the user item route.
     */
    public fetchUser(options: IResourceFetchOptions = {}): Promise<User | null> {
        return this.users.fetch(this.id, options)
    }

    /**
     * @summary Serializes the guild member.
     * @description Returns Discord's member wire payload without inserting account data from another source.
     */
    public toJSON(): IGuildMember {
        return { ...this.data }
    }

    /**
     * @summary Refreshes this snapshot.
     * @description Bypasses the cache by default and returns a separate snapshot.
     * @param options - Cache and refresh overrides
     */
    public refresh(options: IResourceFetchOptions = {}): Promise<GuildMember | null> {
        return this.manager.fetch(this.id, { force: true, ...options })
    }

    /**
     * @summary Edits this resource.
     * @description Returns the updated snapshot and invalidates affected cached reads.
     * @param options - Fields to update and optional audit reason
     */
    public edit(options: IGuildMemberEditOptions): Promise<GuildMember | null> {
        return this.manager.edit(this.id, options)
    }

    /**
     * @summary Kicks this member.
     * @description Reports whether Discord accepted the removal.
     * @param reason - Optional audit-log reason
     */
    public kick(reason?: string): Promise<boolean> {
        return this.manager.kick(this.id, reason)
    }

    /**
     * @summary Fetches guild permissions.
     * @description Returns the computed guild permission bitfield from Discord.
     */
    public fetchPermissions(): Promise<string | null> {
        return this.manager.fetchPermissions(this.id)
    }
}

export { GuildMember }
