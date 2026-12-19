import type { GuildAutoModerationRule } from "../../../../../sdk/guilds/autoModeration/GuildAutoModerationRule"
import type { IResourceFetchOptions } from "../../../../sdk/client/interfaces/IResourceFetchOptions"
import type { AutoModerationRuleEditOptions } from "../../../../sdk/guilds/autoModeration/client/types/AutoModerationRuleEditOptions"

/**
 * @summary Operations delegated by a rule snapshot.
 * @description Defines the part of the owning manager that a snapshot uses for item operations.
 */
interface IAutoModerationRuleOperations {
    /**
     * @summary Fetches the rule.
     * @description Resolves the latest or cached rule within the owning guild.
     * @param rule - Snapshot identifying the requested rule.
     * @param options - Optional cache controls.
     */
    fetch(rule: GuildAutoModerationRule, options?: IResourceFetchOptions): Promise<GuildAutoModerationRule | null>

    /**
     * @summary Edits the rule.
     * @description Returns the response as a new snapshot when accepted by Discord.
     * @param rule - Snapshot identifying the rule and its fixed trigger.
     * @param options - Changed fields and optional audit reason.
     */
    edit(rule: GuildAutoModerationRule, options: AutoModerationRuleEditOptions): Promise<GuildAutoModerationRule | null>

    /**
     * @summary Deletes the rule.
     * @description Reports whether Discord accepted the deletion.
     * @param rule - Snapshot identifying the rule.
     * @param reason - Optional audit-log reason.
     */
    delete(rule: GuildAutoModerationRule, reason?: string): Promise<boolean>
}

export type { IAutoModerationRuleOperations }
