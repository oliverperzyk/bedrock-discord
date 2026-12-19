import type { AutoModerationRuleTriggerType } from "../enums/AutoModerationRuleTriggerType"

/**
 * @summary Trigger metadata fields by trigger type.
 * @description Selects the supported SDK fields for each trigger. Generic spam uses an empty object.
 */
type AutoModerationTriggerFieldsByType = {
    [AutoModerationRuleTriggerType.Keyword]: "keywordFilter" | "regexPatterns" | "allowList"
    [AutoModerationRuleTriggerType.Spam]: never
    [AutoModerationRuleTriggerType.KeywordPreset]: "presets" | "allowList"
    [AutoModerationRuleTriggerType.MentionSpam]: "mentionTotalLimit" | "mentionRaidProtectionEnabled"
    [AutoModerationRuleTriggerType.MemberProfile]: "keywordFilter" | "regexPatterns" | "allowList"
}

export type { AutoModerationTriggerFieldsByType }
