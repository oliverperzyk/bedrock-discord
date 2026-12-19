import type { AutoModerationRuleKeywordPresetType } from "../../base/enums/AutoModerationRuleKeywordPresetType"

/**
 * @summary Discord's trigger metadata fields.
 * @description Carries the snake_case fields selected by the rule's trigger type.
 */
interface IAutoModerationTriggerMetadataBody {
    /**
     * @summary Keyword filter.
     * @description Carries keywords for keyword and profile triggers.
     */
    readonly keyword_filter?: readonly string[]
    /**
     * @summary Regex patterns.
     * @description Carries Rust-flavored pattern strings for keyword and profile triggers.
     */
    readonly regex_patterns?: readonly string[]
    /**
     * @summary Preset IDs.
     * @description Selects Discord word sets for a keyword preset trigger.
     */
    readonly presets?: readonly AutoModerationRuleKeywordPresetType[]
    /**
     * @summary Allowed phrases.
     * @description Exempts matching phrases for triggers with keyword filters or presets.
     */
    readonly allow_list?: readonly string[]
    /**
     * @summary Mention threshold.
     * @description Sets the maximum number of unique role and user mentions per message.
     */
    readonly mention_total_limit?: number
    /**
     * @summary Mention raid protection.
     * @description Preserves an explicit on or off state for a mention spam rule.
     */
    readonly mention_raid_protection_enabled?: boolean
}

export type { IAutoModerationTriggerMetadataBody }
