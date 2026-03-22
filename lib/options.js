"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIOptions = exports.PathFilter = exports.Options = void 0;
const core_1 = require("@actions/core");
const minimatch_1 = require("minimatch");
const limits_1 = require("./limits");
class Options {
    constructor(debug, disableReview, disableReleaseNotes, maxFiles = '0', reviewSimpleChanges = false, reviewCommentLGTM = false, pathFilters = null, systemMessage = '', lightModel = 'gpt-3.5-turbo', heavyModel = 'gpt-3.5-turbo', modelTemperature = '0.0', retries = '3', timeoutMS = '120000', concurrencyLimit = '6', githubConcurrencyLimit = '6', apiBaseUrl = 'https://api.openai.com/v1', language = 'en-US', createRemedyPR = false) {
        this.debug = debug;
        this.disableReview = disableReview;
        this.disableReleaseNotes = disableReleaseNotes;
        this.maxFiles = parseInt(maxFiles);
        this.reviewSimpleChanges = reviewSimpleChanges;
        this.reviewCommentLGTM = reviewCommentLGTM;
        this.pathFilters = new PathFilter(pathFilters);
        this.systemMessage = systemMessage;
        this.lightModel = lightModel;
        this.heavyModel = heavyModel;
        this.modelTemperature = parseFloat(modelTemperature);
        this.retries = parseInt(retries);
        this.timeoutMS = parseInt(timeoutMS);
        this.concurrencyLimit = parseInt(concurrencyLimit);
        this.githubConcurrencyLimit = parseInt(githubConcurrencyLimit);
        this.apiBaseUrl = apiBaseUrl;
        this.language = language;
        this.createRemedyPR = createRemedyPR;
        // detect Groq and set defaults if still using OpenAI defaults
        if (this.apiBaseUrl.includes('groq.com')) {
            if (this.lightModel === 'gpt-3.5-turbo' ||
                this.lightModel === 'gpt-4o-mini') {
                this.lightModel = 'llama-3.1-8b-instant';
            }
            if (this.heavyModel === 'gpt-3.5-turbo' ||
                this.heavyModel === 'gpt-4o') {
                this.heavyModel = 'llama-3.3-70b-versatile';
            }
        }
        this.lightTokenLimits = new limits_1.TokenLimits(this.lightModel);
        this.heavyTokenLimits = new limits_1.TokenLimits(this.heavyModel);
    }
    // print all options using core.info
    print() {
        (0, core_1.info)(`debug: ${this.debug}`);
        (0, core_1.info)(`disable_review: ${this.disableReview}`);
        (0, core_1.info)(`disable_release_notes: ${this.disableReleaseNotes}`);
        (0, core_1.info)(`max_files: ${this.maxFiles}`);
        (0, core_1.info)(`review_simple_changes: ${this.reviewSimpleChanges}`);
        (0, core_1.info)(`review_comment_lgtm: ${this.reviewCommentLGTM}`);
        (0, core_1.info)(`path_filters: ${this.pathFilters}`);
        (0, core_1.info)(`system_message: ${this.systemMessage}`);
        (0, core_1.info)(`light_model: ${this.lightModel}`);
        (0, core_1.info)(`heavy_model: ${this.heavyModel}`);
        (0, core_1.info)(`model_temperature: ${this.modelTemperature}`);
        (0, core_1.info)(`retries: ${this.retries}`);
        (0, core_1.info)(`timeout_ms: ${this.timeoutMS}`);
        (0, core_1.info)(`concurrency_limit: ${this.concurrencyLimit}`);
        (0, core_1.info)(`github_concurrency_limit: ${this.githubConcurrencyLimit}`);
        (0, core_1.info)(`summary_token_limits: ${this.lightTokenLimits.string()}`);
        (0, core_1.info)(`review_token_limits: ${this.heavyTokenLimits.string()}`);
        (0, core_1.info)(`api_base_url: ${this.apiBaseUrl}`);
        (0, core_1.info)(`language: ${this.language}`);
        (0, core_1.info)(`create_remedy_pr: ${this.createRemedyPR}`);
    }
    checkPath(path) {
        const ok = this.pathFilters.check(path);
        (0, core_1.info)(`checking path: ${path} => ${ok}`);
        return ok;
    }
}
exports.Options = Options;
class PathFilter {
    constructor(rules = null) {
        this.rules = [];
        if (rules != null) {
            for (const rule of rules) {
                const trimmed = rule?.trim();
                if (trimmed) {
                    if (trimmed.startsWith('!')) {
                        this.rules.push([trimmed.substring(1).trim(), true]);
                    }
                    else {
                        this.rules.push([trimmed, false]);
                    }
                }
            }
        }
    }
    check(path) {
        if (this.rules.length === 0) {
            return true;
        }
        let included = false;
        let excluded = false;
        let inclusionRuleExists = false;
        for (const [rule, exclude] of this.rules) {
            if ((0, minimatch_1.minimatch)(path, rule)) {
                if (exclude) {
                    excluded = true;
                }
                else {
                    included = true;
                }
            }
            if (!exclude) {
                inclusionRuleExists = true;
            }
        }
        return (!inclusionRuleExists || included) && !excluded;
    }
}
exports.PathFilter = PathFilter;
class AIOptions {
    constructor(model = 'gpt-3.5-turbo', tokenLimits = null) {
        this.model = model;
        if (tokenLimits != null) {
            this.tokenLimits = tokenLimits;
        }
        else {
            this.tokenLimits = new limits_1.TokenLimits(model);
        }
    }
}
exports.AIOptions = AIOptions;
