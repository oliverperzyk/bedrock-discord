import type { IAutoModerationRuleOperations } from "../../../models/internal/guilds/autoModeration/interfaces/IAutoModerationRuleOperations"
import type { IResourceFetchOptions } from "../../../models/sdk/client/interfaces/IResourceFetchOptions"
import type { AutoModerationRuleSnapshot } from "../../../models/sdk/guilds/autoModeration/base/types/AutoModerationRuleSnapshot"
import type { AutoModerationRuleEditOptions } from "../../../models/sdk/guilds/autoModeration/client/types/AutoModerationRuleEditOptions"

/**
 * @summary A guild Auto Moderation rule snapshot.
 * @description Exposes the data from one Discord response and delegates item operations to its guild manager.
 * @example
 * ```ts
 * const rule = await guild.autoModerationRules.fetch(ruleId)
 * const disabled = await rule?.edit({ enabled: false })
 * ```
 */
class GuildAutoModerationRule {
    /**
     * @summary Creates a rule snapshot.
     * @description Associates mapped rule data with the operations for its owning guild.
     * @param manager - Operations provided by the manager that loaded the rule.
     * @param data - Readonly rule data mapped from the Discord response.
     */
    public constructor(
        private readonly manager: IAutoModerationRuleOperations,
        public readonly data: AutoModerationRuleSnapshot,
    ) {}

    /**
     * @summary Rule ID.
     * @description Identifies the rule within its guild.
     */
    public get id(): AutoModerationRuleSnapshot["id"] {
        return this.data.id
    }

    /**
     * @summary Owning guild ID.
     * @description Identifies the guild used by item operations.
     */
    public get guildId(): AutoModerationRuleSnapshot["guildId"] {
        return this.data.guildId
    }

    /**
     * @summary Creator ID.
     * @description Identifies the user who created the rule.
     */
    public get creatorId(): AutoModerationRuleSnapshot["creatorId"] {
        return this.data.creatorId
    }

    /**
     * @summary Rule name.
     * @description Returns Discord's display name for the rule.
     */
    public get name(): AutoModerationRuleSnapshot["name"] {
        return this.data.name
    }

    /**
     * @summary Rule event.
     * @description Indicates when Discord evaluates the rule.
     */
    public get eventType(): AutoModerationRuleSnapshot["eventType"] {
        return this.data.eventType
    }

    /**
     * @summary Rule trigger.
     * @description Identifies the fixed trigger that selects the metadata fields.
     */
    public get triggerType(): AutoModerationRuleSnapshot["triggerType"] {
        return this.data.triggerType
    }

    /**
     * @summary Trigger metadata.
     * @description Returns the criteria associated with the rule's trigger.
     */
    public get triggerMetadata(): AutoModerationRuleSnapshot["triggerMetadata"] {
        return this.data.triggerMetadata
    }

    /**
     * @summary Rule actions.
     * @description Returns the actions configured to run on a match.
     */
    public get actions(): AutoModerationRuleSnapshot["actions"] {
        return this.data.actions
    }

    /**
     * @summary Rule state.
     * @description Indicates whether Discord currently evaluates the rule.
     */
    public get enabled(): AutoModerationRuleSnapshot["enabled"] {
        return this.data.enabled
    }

    /**
     * @summary Exempt role IDs.
     * @description Returns the roles Discord excludes from the rule.
     */
    public get exemptRoles(): AutoModerationRuleSnapshot["exemptRoles"] {
        return this.data.exemptRoles
    }

    /**
     * @summary Exempt channel IDs.
     * @description Returns the channels Discord excludes from the rule.
     */
    public get exemptChannels(): AutoModerationRuleSnapshot["exemptChannels"] {
        return this.data.exemptChannels
    }

    /**
     * @summary Refreshes this rule.
     * @description Bypasses cached reads by default and returns a separate snapshot.
     * @param options - Overrides the refresh and cache behavior.
     */
    public refresh(options: IResourceFetchOptions = {}): Promise<GuildAutoModerationRule | null> {
        return this.manager.fetch(this, { force: true, ...options })
    }

    /**
     * @summary Edits this rule.
     * @description Returns a new snapshot when Discord accepts the update.
     * @param options - Fields to update and optional audit reason.
     */
    public edit(options: AutoModerationRuleEditOptions): Promise<GuildAutoModerationRule | null> {
        return this.manager.edit(this, options)
    }

    /**
     * @summary Deletes this rule.
     * @description Reports whether Discord accepted the deletion.
     * @param reason - Optional audit-log reason.
     */
    public delete(reason?: string): Promise<boolean> {
        return this.manager.delete(this, reason)
    }
}

export { GuildAutoModerationRule }
