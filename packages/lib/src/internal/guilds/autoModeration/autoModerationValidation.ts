import { AutoModerationRuleEventType } from "../../../models/sdk/guilds/autoModeration/base/enums/AutoModerationRuleEventType"
import { AutoModerationRuleKeywordPresetType } from "../../../models/sdk/guilds/autoModeration/base/enums/AutoModerationRuleKeywordPresetType"
import { AutoModerationRuleTriggerType } from "../../../models/sdk/guilds/autoModeration/base/enums/AutoModerationRuleTriggerType"
import type { IAutoModerationTriggerFields } from "../../../models/sdk/guilds/autoModeration/base/interfaces/IAutoModerationTriggerFields"
import type { AutoModerationTriggerFieldsByType } from "../../../models/sdk/guilds/autoModeration/base/types/AutoModerationTriggerFieldsByType"
import type { AutoModerationTriggerMetadata } from "../../../models/sdk/guilds/autoModeration/base/types/AutoModerationTriggerMetadata"
import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import { SnowflakeManager } from "../../../sdk/data/SnowflakeManager"

/**
 * @summary Supported metadata fields for each trigger.
 * @description Used to validate writes and select the relevant fields from Discord responses.
 */
const autoModerationTriggerFields: Readonly<
    Record<AutoModerationRuleTriggerType, readonly (keyof IAutoModerationTriggerFields)[]>
> = {
    [AutoModerationRuleTriggerType.Keyword]: ["keywordFilter", "regexPatterns", "allowList"],
    [AutoModerationRuleTriggerType.Spam]: [],
    [AutoModerationRuleTriggerType.KeywordPreset]: ["presets", "allowList"],
    [AutoModerationRuleTriggerType.MentionSpam]: ["mentionTotalLimit", "mentionRaidProtectionEnabled"],
    [AutoModerationRuleTriggerType.MemberProfile]: ["keywordFilter", "regexPatterns", "allowList"],
} satisfies {
    readonly [Trigger in AutoModerationRuleTriggerType]: readonly AutoModerationTriggerFieldsByType[Trigger][]
}

/**
 * @summary Checks a rule trigger type.
 * @description Accepts the numeric discriminators supported by the REST SDK.
 * @param value - Candidate trigger type.
 */
function isAutoModerationTriggerType(value: unknown): value is AutoModerationRuleTriggerType {
    return typeof value === "number" && Object.hasOwn(autoModerationTriggerFields, value)
}

/**
 * @summary Checks a rule event type.
 * @description Accepts message and profile events from the Auto Moderation reference.
 * @param value - Candidate event type.
 */
function isAutoModerationEventType(value: unknown): value is AutoModerationRuleEventType {
    return value === AutoModerationRuleEventType.MessageSend || value === AutoModerationRuleEventType.MemberUpdate
}

/**
 * @summary Checks an Auto Moderation object.
 * @description Narrows metadata and rule responses to objects with readable named fields.
 * @param value - Candidate object.
 */
function isAutoModerationObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

/**
 * @summary Checks a list of Discord IDs.
 * @description Validates every value, including any holes in a caller-supplied array.
 * @param value - Candidate exemption list.
 */
function isAutoModerationSnowflakeList(value: unknown): value is readonly Snowflake[] {
    return Array.isArray(value) && Array.from(value).every(SnowflakeManager.isSnowflake, SnowflakeManager)
}

/**
 * @summary Checks a bounded integer.
 * @description Accepts nonnegative integers within a documented Discord field limit.
 * @param value - Candidate integer.
 * @param maximum - Inclusive upper limit for the field.
 */
function isAutoModerationInteger(value: unknown, maximum: number): value is number {
    return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= maximum
}

/**
 * @summary Checks an optional array of trigger strings.
 * @description Checks both array length and each string's character count while preserving empty arrays.
 * @param value - Candidate array or omitted field.
 * @param maximumEntries - Inclusive maximum entries.
 * @param maximumCharacters - Inclusive maximum Unicode characters per entry.
 */
function isOptionalStringList(value: unknown, maximumEntries: number, maximumCharacters: number): boolean {
    return (
        value === undefined ||
        (Array.isArray(value) &&
            value.length <= maximumEntries &&
            Array.from(value).every(
                (entry: unknown) => typeof entry === "string" && Array.from(entry).length <= maximumCharacters,
            ))
    )
}

/**
 * @summary Checks metadata for an Auto Moderation trigger.
 * @description Requires compatible fields and enforces documented bounds. When the trigger is unknown, accepts fields that fit at least one supported trigger.
 * @typeParam T - Trigger type if it is known before the request.
 * @param metadata - Candidate metadata object in SDK field names.
 * @param triggerType - Existing or requested trigger, if known.
 */
function isAutoModerationTriggerMetadata<T extends AutoModerationRuleTriggerType>(
    metadata: unknown,
    triggerType?: T,
): metadata is AutoModerationTriggerMetadata<T> {
    if (!isAutoModerationObject(metadata)) return false

    const keys = Object.keys(metadata).filter((key) => metadata[key] !== undefined)
    const variants: readonly (readonly string[])[] =
        triggerType === undefined
            ? Object.values(autoModerationTriggerFields)
            : [autoModerationTriggerFields[triggerType]]
    if (!variants.some((fields) => keys.every((key) => fields.includes(key)))) return false

    const { keywordFilter, regexPatterns, presets, allowList, mentionTotalLimit, mentionRaidProtectionEnabled } =
        metadata
    const allowListLimit =
        triggerType === undefined || triggerType === AutoModerationRuleTriggerType.KeywordPreset ? 1000 : 100
    return (
        isOptionalStringList(keywordFilter, 1000, 60) &&
        isOptionalStringList(regexPatterns, 10, 260) &&
        isOptionalStringList(allowList, allowListLimit, 60) &&
        (presets === undefined ||
            (Array.isArray(presets) &&
                Array.from(presets).every(
                    (preset) =>
                        preset === AutoModerationRuleKeywordPresetType.Profanity ||
                        preset === AutoModerationRuleKeywordPresetType.SexualContent ||
                        preset === AutoModerationRuleKeywordPresetType.Slurs,
                ))) &&
        (mentionTotalLimit === undefined || isAutoModerationInteger(mentionTotalLimit, 50)) &&
        (mentionRaidProtectionEnabled === undefined || typeof mentionRaidProtectionEnabled === "boolean")
    )
}

export {
    autoModerationTriggerFields,
    isAutoModerationEventType,
    isAutoModerationInteger,
    isAutoModerationObject,
    isAutoModerationSnowflakeList,
    isAutoModerationTriggerMetadata,
    isAutoModerationTriggerType,
}
