import { mapAutoModerationRule } from "../../../internal/guilds/autoModeration/mapAutoModerationRule"
import {
    serializeAutoModerationRuleCreate,
    serializeAutoModerationRuleEdit,
} from "../../../internal/guilds/autoModeration/serializeAutoModerationRule"
import type { IAutoModerationRuleOperations } from "../../../models/internal/guilds/autoModeration/interfaces/IAutoModerationRuleOperations"
import type { IResourceFetchOptions } from "../../../models/sdk/client/interfaces/IResourceFetchOptions"
import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import type { AutoModerationRuleCreateOptions } from "../../../models/sdk/guilds/autoModeration/client/types/AutoModerationRuleCreateOptions"
import type { AutoModerationRuleEditOptions } from "../../../models/sdk/guilds/autoModeration/client/types/AutoModerationRuleEditOptions"
import type { AutoModerationRuleResponse } from "../../../models/sdk/guilds/autoModeration/wire/types/AutoModerationRuleResponse"
import type { DiscordRestClient } from "../../client/DiscordRestClient"
import { SnowflakeManager } from "../../data/SnowflakeManager"
import { Routes } from "../../globals/Routes"
import { GuildAutoModerationRule } from "./GuildAutoModerationRule"

/**
 * @summary Manages Auto Moderation rules for one guild.
 * @description Uses the shared REST client to fetch and mutate rules. Discord requires Manage Guild for every operation.
 * @example
 * ```ts
 * const rules = await guild.autoModerationRules.list()
 * const rule = await guild.autoModerationRules.fetch(ruleId)
 * ```
 */
class GuildAutoModerationRuleManager implements IAutoModerationRuleOperations {
    /**
     * @summary Creates a guild rule manager.
     * @description Associates rule operations and cache keys with one guild.
     * @param client - Shared authenticated REST client.
     * @param guildId - Owning guild snowflake.
     */
    public constructor(
        public readonly client: DiscordRestClient,
        public readonly guildId: Snowflake,
    ) {}

    /**
     * @summary Lists the guild's rules.
     * @description Caches the complete collection, including an empty collection, after every rule has been hydrated.
     * @param options - Cache and refresh controls.
     */
    public async list(options: IResourceFetchOptions = {}): Promise<readonly GuildAutoModerationRule[] | null> {
        const url = this.collectionUrl
        return this.client.fetchResource(
            url,
            async () => {
                const response = await this.client.get<readonly AutoModerationRuleResponse[]>(url)
                if (!response.success || !Array.isArray(response.data)) return null

                const rules: GuildAutoModerationRule[] = []
                for (const data of response.data) {
                    const rule = this.resolve(data)
                    if (!rule) return null
                    rules.push(rule)
                }
                return Object.freeze(rules)
            },
            options,
        )
    }

    /**
     * @summary Fetches one rule.
     * @description Uses a separate cache entry for the rule and verifies its identity against the requested route.
     * @param rule - Rule ID or a snapshot belonging to this manager's guild.
     * @param options - Cache and refresh controls.
     */
    public async fetch(
        rule: Snowflake | GuildAutoModerationRule,
        options: IResourceFetchOptions = {},
    ): Promise<GuildAutoModerationRule | null> {
        const id = this.resolveId(rule)
        const url = this.itemUrl(id)
        return this.client.fetchResource(
            url,
            async () => {
                const response = await this.client.get<AutoModerationRuleResponse>(url)
                return response.success ? this.resolve(response.data, id) : null
            },
            options,
        )
    }

    /**
     * @summary Creates a rule.
     * @description Returns Discord's new rule snapshot and invalidates affected cached reads on success.
     * @param options - New rule settings and optional audit reason.
     */
    public async create(options: AutoModerationRuleCreateOptions): Promise<GuildAutoModerationRule | null> {
        const response = await this.client.post<AutoModerationRuleResponse>(
            this.collectionUrl,
            serializeAutoModerationRuleCreate(options),
            options.reason,
        )
        if (!response.success) return null

        const data = response.data
        const id = data?.guild_id === this.guildId && SnowflakeManager.isSnowflake(data.id) ? data.id : undefined
        this.invalidate(id)
        return this.resolve(data)
    }

    /**
     * @summary Edits a rule.
     * @description Validates edits against a snapshot's fixed trigger when available and returns a fresh snapshot on success.
     * @param rule - Rule ID or a snapshot belonging to this manager's guild.
     * @param options - Fields to change and optional audit reason.
     */
    public async edit(
        rule: Snowflake | GuildAutoModerationRule,
        options: AutoModerationRuleEditOptions,
    ): Promise<GuildAutoModerationRule | null> {
        const id = this.resolveId(rule)
        const triggerType = rule instanceof GuildAutoModerationRule ? rule.triggerType : undefined
        const response = await this.client.patch<AutoModerationRuleResponse>(
            this.itemUrl(id),
            serializeAutoModerationRuleEdit(options, triggerType),
            options.reason,
        )
        if (!response.success) return null

        this.invalidate(id)
        return this.resolve(response.data, id)
    }

    /**
     * @summary Deletes a rule.
     * @description Treats Discord's empty success response as confirmation and invalidates affected caches.
     * @param rule - Rule ID or a snapshot belonging to this manager's guild.
     * @param reason - Optional audit-log reason.
     */
    public async delete(rule: Snowflake | GuildAutoModerationRule, reason?: string): Promise<boolean> {
        const id = this.resolveId(rule)
        const response = await this.client.delete(this.itemUrl(id), reason)
        if (!response.success) return false

        this.invalidate(id)
        return true
    }

    /**
     * @summary Rule collection URL.
     * @description Serves as both the list endpoint and the guild-specific collection cache key.
     */
    private get collectionUrl(): string {
        return Routes.getGuildResource(this.guildId, "auto-moderation/rules")
    }

    /**
     * @summary Builds an item URL.
     * @description Validates the rule snowflake before using it as a route segment.
     * @param id - Rule ID in this guild.
     */
    private itemUrl(id: Snowflake): string {
        return `${this.collectionUrl}/${Routes.guildResourceId(id)}`
    }

    /**
     * @summary Resolves a rule reference.
     * @description Rejects snapshots from another guild before cache or REST access.
     * @param rule - Requested rule ID or snapshot.
     */
    private resolveId(rule: Snowflake | GuildAutoModerationRule): Snowflake {
        if (typeof rule === "string") return rule
        if (!(rule instanceof GuildAutoModerationRule) || rule.guildId !== this.guildId)
            throw new TypeError("The Auto Moderation rule must belong to this guild.")
        return rule.id
    }

    /**
     * @summary Hydrates a rule snapshot.
     * @description Rejects data that cannot be safely associated with the guild or addressed item.
     * @param data - Discord response data.
     * @param id - Expected rule ID for an item response.
     */
    private resolve(data: AutoModerationRuleResponse | undefined, id?: Snowflake): GuildAutoModerationRule | null {
        const snapshot = mapAutoModerationRule(data, this.guildId, id)
        if (!snapshot) return null

        const rule = new GuildAutoModerationRule(this, snapshot)
        Object.freeze(rule)
        return rule
    }

    /**
     * @summary Invalidates cached rule reads after a successful mutation.
     * @description Invalidates the collection and the addressed item, or all rule items when the created ID is unavailable.
     * @param id - Affected rule ID when known.
     */
    private invalidate(id?: Snowflake): void {
        this.client.invalidateResource(this.collectionUrl)
        if (id === undefined) this.client.invalidateCache(`${this.collectionUrl}/`)
        else this.client.invalidateResource(this.itemUrl(id))
    }
}

export { GuildAutoModerationRuleManager }
