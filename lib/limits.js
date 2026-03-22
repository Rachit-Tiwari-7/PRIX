"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenLimits = void 0;
class TokenLimits {
    constructor(model = 'llama-3.1-8b-instant') {
        this.knowledgeCutOff = '2023-12-01';
        if (model.includes('gpt-4o-mini')) {
            this.maxTokens = 128000;
            this.responseTokens = 16000;
        }
        else if (model.includes('gpt-4o')) {
            this.maxTokens = 128000;
            this.responseTokens = 4000;
        }
        else if (model.includes('llama3') ||
            model.includes('llama-3') ||
            model.includes('groq')) {
            this.maxTokens = 128000;
            this.responseTokens = 8000;
        }
        else if (model === 'gpt-4-32k') {
            this.maxTokens = 32600;
            this.responseTokens = 4000;
        }
        else if (model === 'gpt-3.5-turbo-16k') {
            this.maxTokens = 16300;
            this.responseTokens = 3000;
        }
        else if (model === 'gpt-4') {
            this.maxTokens = 8000;
            this.responseTokens = 2000;
        }
        else {
            this.maxTokens = 8000;
            this.responseTokens = 2000;
        }
        // provide some margin for the request tokens
        this.requestTokens = this.maxTokens - this.responseTokens - 100;
    }
    string() {
        return `max_tokens=${this.maxTokens}, request_tokens=${this.requestTokens}, response_tokens=${this.responseTokens}`;
    }
}
exports.TokenLimits = TokenLimits;
