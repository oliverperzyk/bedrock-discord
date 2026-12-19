/**
 * @summary AutoModerationRuleKeywordPresetType.
 * @description Discord-maintained word sets for keyword preset rules.
 */
enum AutoModerationRuleKeywordPresetType {
    /**
     * @summary Profanity.
     * @description Selects the profanity word set.
     */
    Profanity = 1,

    /**
     * @summary Sexual content.
     * @description Selects the sexually explicit content word set.
     */
    SexualContent = 2,

    /**
     * @summary Slurs.
     * @description Selects the slur word set.
     */
    Slurs = 3,
}

export { AutoModerationRuleKeywordPresetType }
