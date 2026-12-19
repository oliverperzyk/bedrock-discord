import { AutoModerationActionType } from "../../../models/sdk/guilds/autoModeration/base/enums/AutoModerationActionType"
import type { AutoModerationRuleTriggerType } from "../../../models/sdk/guilds/autoModeration/base/enums/AutoModerationRuleTriggerType"
import type { AutoModerationAction } from "../../../models/sdk/guilds/autoModeration/base/types/AutoModerationAction"
import type { AutoModerationRuleSnapshot } from "../../../models/sdk/guilds/autoModeration/base/types/AutoModerationRuleSnapshot"
import type { AutoModerationTriggerMetadata } from "../../../models/sdk/guilds/autoModeration/base/types/AutoModerationTriggerMetadata"
import type { IAutoModerationTriggerMetadataBody } from "../../../models/sdk/guilds/autoModeration/wire/interfaces/IAutoModerationTriggerMetadataBody"
import type { AutoModerationRuleResponse } from "../../../models/sdk/guilds/autoModeration/wire/types/AutoModerationRuleResponse"
import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import { SnowflakeManager } from "../../../sdk/data/SnowflakeManager"
import { AutoModerationRuleValidation } from "./AutoModerationRuleValidation"

/**
 * @summary Maps Auto Moderation rule responses.
 * @description Checks rule identity and converts Discord fields into immutable SDK snapshots.
 */
class AutoModerationRuleMapper {
    /**
     * @summary Prevents instantiation.
     * @description Callers use the static methods for this stateless helper.
     */
    private constructor() {}

    /**
     * @summary Maps a rule's trigger metadata.
     * @description Selects the associated wire fields and freezes copies of nested arrays.
     * @typeParam T - Trigger type used to interpret the metadata.
     * @param triggerType - Trigger reported by Discord.
     * @param data - Trigger metadata in Discord wire format.
     */
    private static mapTriggerMetadata<T extends AutoModerationRuleTriggerType>(
        triggerType: T,
        data: IAutoModerationTriggerMetadataBody,
    ): AutoModerationTriggerMetadata<T> | null {
        if (!AutoModerationRuleValidation.isObject(data)) return null

        const values = {
            keywordFilter: data.keyword_filter,
            regexPatterns: data.regex_patterns,
            presets: data.presets,
            allowList: data.allow_list,
            mentionTotalLimit: data.mention_total_limit,
            mentionRaidProtectionEnabled: data.mention_raid_protection_enabled,
        }
        const metadata = Object.fromEntries(
            AutoModerationRuleValidation.getTriggerFields(triggerType).flatMap((key) => {
                const value = values[key]
                return value === undefined ? [] : [[key, Array.isArray(value) ? Object.freeze([...value]) : value]]
            }),
        )
        return AutoModerationRuleValidation.isTriggerMetadata(metadata, triggerType) ? Object.freeze(metadata) : null
    }

    /**
     * @summary Maps a Discord Auto Moderation action.
     * @description Validates the discriminator and associated fields before exposing readonly SDK metadata.
     * @param data - Candidate action in Discord wire format.
     */
    private static mapAction(data: unknown): AutoModerationAction | null {
        if (!AutoModerationRuleValidation.isObject(data)) return null
        const { type, metadata } = data
        switch (type) {
            case AutoModerationActionType.BlockMessage: {
                if (metadata === undefined) return Object.freeze({ type })
                if (!AutoModerationRuleValidation.isObject(metadata)) return null
                const customMessage = metadata.custom_message
                if (customMessage === undefined) return Object.freeze({ type, metadata: Object.freeze({}) })
                if (customMessage !== null && typeof customMessage !== "string") return null
                return Object.freeze({ type, metadata: Object.freeze({ customMessage }) })
            }
            case AutoModerationActionType.SendAlertMessage:
                if (
                    !AutoModerationRuleValidation.isObject(metadata) ||
                    !SnowflakeManager.isSnowflake(metadata.channel_id)
                )
                    return null
                return Object.freeze({ type, metadata: Object.freeze({ channelId: metadata.channel_id }) })
            case AutoModerationActionType.Timeout:
                if (
                    !AutoModerationRuleValidation.isObject(metadata) ||
                    !AutoModerationRuleValidation.isIntegerInRange(metadata.duration_seconds, 2_419_200)
                )
                    return null
                return Object.freeze({ type, metadata: Object.freeze({ durationSeconds: metadata.duration_seconds }) })
            case AutoModerationActionType.BlockMemberInteraction:
                if (
                    metadata !== undefined &&
                    (!AutoModerationRuleValidation.isObject(metadata) || Object.keys(metadata).length > 0)
                )
                    return null
                return Object.freeze({ type })
            default:
                return null
        }
    }

    /**
     * @summary Maps a Discord Auto Moderation rule.
     * @description Requires the expected guild and rule identity and produces immutable data suitable for caching.
     * @param data - Discord's response, if it contained a rule.
     * @param guildId - Guild addressed by the manager.
     * @param ruleId - Expected rule ID when the route addresses an existing rule.
     */
    public static map(
        data: AutoModerationRuleResponse | undefined,
        guildId: Snowflake,
        ruleId?: Snowflake,
    ): AutoModerationRuleSnapshot | null {
        if (
            !AutoModerationRuleValidation.isObject(data) ||
            data.guild_id !== guildId ||
            !SnowflakeManager.isSnowflake(data.id) ||
            (ruleId !== undefined && data.id !== ruleId) ||
            !SnowflakeManager.isSnowflake(data.creator_id) ||
            typeof data.name !== "string" ||
            typeof data.enabled !== "boolean" ||
            !AutoModerationRuleValidation.isEventType(data.event_type) ||
            !AutoModerationRuleValidation.isTriggerType(data.trigger_type) ||
            !Array.isArray(data.actions) ||
            !AutoModerationRuleValidation.isSnowflakeList(data.exempt_roles) ||
            !AutoModerationRuleValidation.isSnowflakeList(data.exempt_channels)
        ) {
            return null
        }

        const triggerMetadata = this.mapTriggerMetadata(data.trigger_type, data.trigger_metadata)
        if (!triggerMetadata) return null
        const actions: AutoModerationAction[] = []
        for (const action of data.actions) {
            const mapped = this.mapAction(action)
            if (!mapped) return null
            actions.push(mapped)
        }

        // The metadata was validated against this exact trigger before constructing the discriminated snapshot.
        return Object.freeze({
            id: data.id,
            guildId,
            creatorId: data.creator_id,
            name: data.name,
            enabled: data.enabled,
            eventType: data.event_type,
            triggerType: data.trigger_type,
            triggerMetadata,
            actions: Object.freeze(actions),
            exemptRoles: Object.freeze([...data.exempt_roles]),
            exemptChannels: Object.freeze([...data.exempt_channels]),
        }) as AutoModerationRuleSnapshot
    }
}

export { AutoModerationRuleMapper }
