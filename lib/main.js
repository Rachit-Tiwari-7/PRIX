"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@actions/core");
const bot_1 = require("./bot");
const options_1 = require("./options");
const prompts_1 = require("./prompts");
const review_1 = require("./review");
const review_comment_1 = require("./review-comment");
async function run() {
    const options = new options_1.Options((0, core_1.getBooleanInput)('debug'), (0, core_1.getBooleanInput)('disable_review'), (0, core_1.getBooleanInput)('disable_release_notes'), (0, core_1.getInput)('max_files'), (0, core_1.getBooleanInput)('review_simple_changes'), (0, core_1.getBooleanInput)('review_comment_lgtm'), (0, core_1.getMultilineInput)('path_filters'), (0, core_1.getInput)('system_message'), (0, core_1.getInput)('light_model'), (0, core_1.getInput)('heavy_model'), (0, core_1.getInput)('model_temperature'), (0, core_1.getInput)('retries'), (0, core_1.getInput)('timeout_ms'), (0, core_1.getInput)('concurrency_limit'), (0, core_1.getInput)('github_concurrency_limit'), (0, core_1.getInput)('api_base_url'), (0, core_1.getInput)('language'), (0, core_1.getBooleanInput)('create_remedy_pr'));
    // print options
    options.print();
    const prompts = new prompts_1.Prompts((0, core_1.getInput)('summarize'), (0, core_1.getInput)('summarize_release_notes'));
    // Create two bots, one for summary and one for review
    let lightBot = null;
    try {
        lightBot = new bot_1.Bot(options, new options_1.AIOptions(options.lightModel, options.lightTokenLimits));
    }
    catch (e) {
        (0, core_1.warning)(`Skipped: failed to create summary bot, please check your AI API key: ${e}, backtrace: ${e.stack}`);
        return;
    }
    let heavyBot = null;
    try {
        heavyBot = new bot_1.Bot(options, new options_1.AIOptions(options.heavyModel, options.heavyTokenLimits));
    }
    catch (e) {
        (0, core_1.warning)(`Skipped: failed to create review bot, please check your AI API key: ${e}, backtrace: ${e.stack}`);
        return;
    }
    try {
        // check if the event is pull_request
        if (process.env.GITHUB_EVENT_NAME === 'pull_request' ||
            process.env.GITHUB_EVENT_NAME === 'pull_request_target') {
            await (0, review_1.codeReview)(lightBot, heavyBot, options, prompts);
        }
        else if (process.env.GITHUB_EVENT_NAME === 'pull_request_review_comment') {
            await (0, review_comment_1.handleReviewComment)(heavyBot, options, prompts);
        }
        else {
            (0, core_1.warning)('Skipped: this action only works on push events or pull_request');
        }
    }
    catch (e) {
        if (e instanceof Error) {
            (0, core_1.setFailed)(`Failed to run: ${e.message}, backtrace: ${e.stack}`);
        }
        else {
            (0, core_1.setFailed)(`Failed to run: ${e}, backtrace: ${e.stack}`);
        }
    }
}
process
    .on('unhandledRejection', (reason, p) => {
    (0, core_1.warning)(`Unhandled Rejection at Promise: ${reason}, promise is ${p}`);
})
    .on('uncaughtException', (e) => {
    (0, core_1.warning)(`Uncaught Exception thrown: ${e}, backtrace: ${e.stack}`);
});
run().catch((e) => {
    (0, core_1.setFailed)(`Unexpected error: ${e.message}`);
});
