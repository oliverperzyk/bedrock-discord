import { AutoModerationActionType } from "../../../models/sdk/guilds/autoModeration/base/enums/AutoModerationActionType"
import { AutoModerationRuleEventType } from "../../../models/sdk/guilds/autoModeration/base/enums/AutoModerationRuleEventType"
import { AutoModerationRuleTriggerType } from "../../../models/sdk/guilds/autoModeration/base/enums/AutoModerationRuleTriggerType"
import type { AutoModerationRuleCreateOptions } from "../../../models/sdk/guilds/autoModeration/client/types/AutoModerationRuleCreateOptions"
import type { AutoModerationRuleEditOptions } from "../../../models/sdk/guilds/autoModeration/client/types/AutoModerationRuleEditOptions"
import type { AutoModerationActionBody } from "../../../models/sdk/guilds/autoModeration/wire/types/AutoModerationActionBody"
import type { AutoModerationRuleCreateBody } from "../../../models/sdk/guilds/autoModeration/wire/types/AutoModerationRuleCreateBody"
import type { AutoModerationRuleEditBody } from "../../../models/sdk/guilds/autoModeration/wire/types/AutoModerationRuleEditBody"
import { SnowflakeManager } from "../../../sdk/data/SnowflakeManager"
import { AutoModerationRuleValidation } from "./AutoModerationRuleValidation"

/**
 * @summary Serializes Auto Moderation rule writes.
 * @description Validates rule options and converts them to Discord's request fields.
 */
class AutoModerationRuleSerializer {
    /**
     * @summary Prevents instantiation.
     * @description Callers use the static methods for this stateless helper.
     */
    private constructor() {}

    /**
     * @summary Checks action metadata keys.
     * @description Requires a metadata object with only the field that applies to the action.
     * @param metadata - Candidate action metadata.
     * @param field - SDK field supported for this action.
     */
    private static hasActionMetadataField(metadata: unknown, field: string): metadata is Record<string, unknown> {
        return (
            AutoModerationRuleValidation.isObject(metadata) &&
            Object.keys(metadata).every((key) => key === field || metadata[key] === undefined)
        )
    }

    /**
     * @summary Serializes an Auto Moderation action.
     * @description Enforces action-specific metadata and checks the action against the trigger when it is known.
     * @param action - Candidate SDK action.
     * @param triggerType - Existing or requested trigger, if known.
     */
    private static serializeAction(
        action: unknown,
        triggerType?: AutoModerationRuleTriggerType,
    ): AutoModerationActionBody {
        if (!AutoModerationRuleValidation.isObject(action))
            throw new TypeError("An Auto Moderation action must be an object.")
        const { type, metadata } = action
        if (triggerType !== undefined) {
            const profileTrigger = triggerType === AutoModerationRuleTriggerType.MemberProfile
            const profileAction = type === AutoModerationActionType.BlockMemberInteraction
            if (profileTrigger !== profileAction)
                throw new TypeError(
                    "Member profile rules require block member interaction, which other rules cannot use.",
                )
        }

        switch (type) {
            case AutoModerationActionType.BlockMessage: {
                if (metadata === undefined) return { type }
                if (!this.hasActionMetadataField(metadata, "customMessage"))
                    throw new TypeError("Block message action metadata only accepts customMessage.")
                const { customMessage } = metadata
                if (customMessage !== undefined && customMessage !== null) {
                    if (typeof customMessage !== "string")
                        throw new TypeError("customMessage must be a string or null.")
                    if (Array.from(customMessage).length > 150)
                        throw new RangeError("customMessage cannot exceed 150 characters.")
                }
                return { type, metadata: { custom_message: customMessage } }
            }
            case AutoModerationActionType.SendAlertMessage:
                if (
                    !this.hasActionMetadataField(metadata, "channelId") ||
                    !SnowflakeManager.isSnowflake(metadata.channelId)
                )
                    throw new TypeError("A send alert action requires a channelId snowflake.")
                return { type, metadata: { channel_id: metadata.channelId } }
            case AutoModerationActionType.Timeout:
                if (
                    triggerType !== undefined &&
                    triggerType !== AutoModerationRuleTriggerType.Keyword &&
                    triggerType !== AutoModerationRuleTriggerType.MentionSpam
                ) {
                    throw new TypeError("Only keyword and mention spam rules can time out members.")
                }
                if (
                    !this.hasActionMetadataField(metadata, "durationSeconds") ||
                    !AutoModerationRuleValidation.isIntegerInRange(metadata.durationSeconds, 2_419_200)
                )
                    throw new TypeError("A timeout action requires an integer durationSeconds between 0 and 2419200.")
                return { type, metadata: { duration_seconds: metadata.durationSeconds } }
            case AutoModerationActionType.BlockMemberInteraction:
                if (metadata !== undefined) throw new TypeError("Block member interaction does not accept metadata.")
                return { type }
            default:
                throw new TypeError("Unknown Auto Moderation action type.")
        }
    }

    /**
     * @summary Serializes Auto Moderation actions.
     * @description Validates each entry and retains the caller's action order.
     * @param actions - The action array to send to Discord.
     * @param triggerType - Existing or requested trigger, if known.
     */
    private static serializeActions(
        actions: readonly unknown[],
        triggerType?: AutoModerationRuleTriggerType,
    ): readonly AutoModerationActionBody[] {
        if (!Array.isArray(actions)) throw new TypeError("Auto Moderation actions must be an array.")
        return Array.from(actions, (action) => this.serializeAction(action, triggerType))
    }

    /**
     * @summary Serializes the shared mutation fields.
     * @description Converts field names to Discord's JSON names. Undefined fields are omitted by the JSON transport.
     * @param options - Supplied rule changes.
     * @param triggerType - Existing or requested trigger, if known.
     */
    private static serializeRuleFields(
        options: Omit<AutoModerationRuleEditOptions, "actions">,
        triggerType?: AutoModerationRuleTriggerType,
    ): AutoModerationRuleEditBody {
        const { name, enabled, eventType, triggerMetadata, exemptRoles, exemptChannels } = options
        if (name !== undefined && typeof name !== "string") throw new TypeError("The rule name must be a string.")
        if (enabled !== undefined && typeof enabled !== "boolean") throw new TypeError("enabled must be a boolean.")
        if (eventType !== undefined) {
            const expectedEvent =
                triggerType === AutoModerationRuleTriggerType.MemberProfile
                    ? AutoModerationRuleEventType.MemberUpdate
                    : AutoModerationRuleEventType.MessageSend
            if (
                !AutoModerationRuleValidation.isEventType(eventType) ||
                (triggerType !== undefined && eventType !== expectedEvent)
            )
                throw new TypeError("The rule event type must match its trigger.")
        }
        if (
            exemptRoles !== undefined &&
            (!AutoModerationRuleValidation.isSnowflakeList(exemptRoles) || exemptRoles.length > 20)
        )
            throw new TypeError("exemptRoles must contain up to 20 role snowflakes.")
        if (
            exemptChannels !== undefined &&
            (!AutoModerationRuleValidation.isSnowflakeList(exemptChannels) || exemptChannels.length > 50)
        )
            throw new TypeError("exemptChannels must contain up to 50 channel snowflakes.")
        if (
            triggerMetadata !== undefined &&
            !AutoModerationRuleValidation.isTriggerMetadata(triggerMetadata, triggerType)
        )
            throw new TypeError("Invalid Auto Moderation trigger metadata.")

        return {
            name,
            event_type: eventType,
            trigger_metadata:
                triggerMetadata === undefined
                    ? undefined
                    : {
                          keyword_filter: triggerMetadata.keywordFilter,
                          regex_patterns: triggerMetadata.regexPatterns,
                          presets: triggerMetadata.presets,
                          allow_list: triggerMetadata.allowList,
                          mention_total_limit: triggerMetadata.mentionTotalLimit,
                          mention_raid_protection_enabled: triggerMetadata.mentionRaidProtectionEnabled,
                      },
            enabled,
            exempt_roles: exemptRoles,
            exempt_channels: exemptChannels,
        }
    }

    /**
     * @summary Serializes a new Auto Moderation rule.
     * @description Requires its trigger configuration and actions before issuing a REST request.
     * @param options - Rule settings and optional audit reason.
     */
    public static serializeCreate(options: AutoModerationRuleCreateOptions): AutoModerationRuleCreateBody {
        const { triggerType, actions, ...fields } = options
        if (!AutoModerationRuleValidation.isTriggerType(triggerType))
            throw new TypeError("Unknown Auto Moderation trigger type.")
        if (typeof fields.name !== "string" || !AutoModerationRuleValidation.isEventType(fields.eventType))
            throw new TypeError("Creating an Auto Moderation rule requires a name and event type.")
        if ((triggerType === AutoModerationRuleTriggerType.Spam) !== (fields.triggerMetadata === undefined))
            throw new TypeError("Trigger metadata is required for configurable rules and omitted for generic spam.")

        return {
            ...this.serializeRuleFields(fields, triggerType),
            name: fields.name,
            event_type: fields.eventType,
            trigger_type: triggerType,
            actions: this.serializeActions(actions, triggerType),
        }
    }

    /**
     * @summary Serializes a partial Auto Moderation rule edit.
     * @description Preserves explicit false values and empty arrays and validates against a known trigger when available.
     * @param options - Fields to update and optional audit reason.
     * @param existingTrigger - The rule's fixed trigger when editing a snapshot.
     */
    public static serializeEdit(
        options: AutoModerationRuleEditOptions,
        existingTrigger?: AutoModerationRuleTriggerType,
    ): AutoModerationRuleEditBody {
        const { triggerType, actions, ...fields } = options
        if (triggerType !== undefined) throw new TypeError("The Auto Moderation trigger type cannot be changed.")
        return {
            ...this.serializeRuleFields(fields, existingTrigger),
            actions: actions === undefined ? undefined : this.serializeActions(actions, existingTrigger),
        }
    }
}

export { AutoModerationRuleSerializer }
