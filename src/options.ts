import {info} from '@actions/core'
import {minimatch} from 'minimatch'
import {TokenLimits} from './limits'

export class Options {
  debug: boolean
  disableReview: boolean
  disableReleaseNotes: boolean
  maxFiles: number
  reviewSimpleChanges: boolean
  reviewCommentLGTM: boolean
  pathFilters: PathFilter
  systemMessage: string
  lightModel: string
  heavyModel: string
  modelTemperature: number
  retries: number
  timeoutMS: number
  concurrencyLimit: number
  githubConcurrencyLimit: number
  lightTokenLimits: TokenLimits
  heavyTokenLimits: TokenLimits
  apiBaseUrl: string
  language: string
  createRemedyPR: boolean

  constructor(
    debug: boolean,
    disableReview: boolean,
    disableReleaseNotes: boolean,
    maxFiles = '0',
    reviewSimpleChanges = false,
    reviewCommentLGTM = false,
    pathFilters: string[] | null = null,
    systemMessage = '',
    lightModel = 'gpt-3.5-turbo',
    heavyModel = 'gpt-3.5-turbo',
    modelTemperature = '0.0',
    retries = '3',
    timeoutMS = '120000',
    concurrencyLimit = '6',
    githubConcurrencyLimit = '6',
    apiBaseUrl = 'https://api.openai.com/v1',
    language = 'en-US',
    createRemedyPR = false
  ) {
    this.debug = debug
    this.disableReview = disableReview
    this.disableReleaseNotes = disableReleaseNotes
    this.maxFiles = parseInt(maxFiles)
    this.reviewSimpleChanges = reviewSimpleChanges
    this.reviewCommentLGTM = reviewCommentLGTM
    this.pathFilters = new PathFilter(pathFilters)
    this.systemMessage = systemMessage
    this.lightModel = lightModel
    this.heavyModel = heavyModel
    this.modelTemperature = parseFloat(modelTemperature)
    this.retries = parseInt(retries)
    this.timeoutMS = parseInt(timeoutMS)
    this.concurrencyLimit = parseInt(concurrencyLimit)
    this.githubConcurrencyLimit = parseInt(githubConcurrencyLimit)
    this.apiBaseUrl = apiBaseUrl
    this.language = language
    this.createRemedyPR = createRemedyPR

    // detect Groq and set defaults if still using OpenAI defaults
    if (this.apiBaseUrl.includes('groq.com')) {
      if (
        this.lightModel === 'gpt-3.5-turbo' ||
        this.lightModel === 'gpt-4o-mini'
      ) {
        this.lightModel = 'llama-3.1-8b-instant'
      }
      if (
        this.heavyModel === 'gpt-3.5-turbo' ||
        this.heavyModel === 'gpt-4o'
      ) {
        this.heavyModel = 'llama-3.3-70b-versatile'
      }
    }

    this.lightTokenLimits = new TokenLimits(this.lightModel)
    this.heavyTokenLimits = new TokenLimits(this.heavyModel)
  }

  // print all options using core.info
  print(): void {
    info(`debug: ${this.debug}`)
    info(`disable_review: ${this.disableReview}`)
    info(`disable_release_notes: ${this.disableReleaseNotes}`)
    info(`max_files: ${this.maxFiles}`)
    info(`review_simple_changes: ${this.reviewSimpleChanges}`)
    info(`review_comment_lgtm: ${this.reviewCommentLGTM}`)
    info(`path_filters: ${this.pathFilters}`)
    info(`system_message: ${this.systemMessage}`)
    info(`light_model: ${this.lightModel}`)
    info(`heavy_model: ${this.heavyModel}`)
    info(`model_temperature: ${this.modelTemperature}`)
    info(`retries: ${this.retries}`)
    info(`timeout_ms: ${this.timeoutMS}`)
    info(`concurrency_limit: ${this.concurrencyLimit}`)
    info(`github_concurrency_limit: ${this.githubConcurrencyLimit}`)
    info(`summary_token_limits: ${this.lightTokenLimits.string()}`)
    info(`review_token_limits: ${this.heavyTokenLimits.string()}`)
    info(`api_base_url: ${this.apiBaseUrl}`)
    info(`language: ${this.language}`)
    info(`create_remedy_pr: ${this.createRemedyPR}`)
  }

  checkPath(path: string): boolean {
    const ok = this.pathFilters.check(path)
    info(`checking path: ${path} => ${ok}`)
    return ok
  }
}

export class PathFilter {
  private readonly rules: Array<[string /* rule */, boolean /* exclude */]>

  constructor(rules: string[] | null = null) {
    this.rules = []
    if (rules != null) {
      for (const rule of rules) {
        const trimmed = rule?.trim()
        if (trimmed) {
          if (trimmed.startsWith('!')) {
            this.rules.push([trimmed.substring(1).trim(), true])
          } else {
            this.rules.push([trimmed, false])
          }
        }
      }
    }
  }

  check(path: string): boolean {
    if (this.rules.length === 0) {
      return true
    }

    let included = false
    let excluded = false
    let inclusionRuleExists = false

    for (const [rule, exclude] of this.rules) {
      if (minimatch(path, rule)) {
        if (exclude) {
          excluded = true
        } else {
          included = true
        }
      }
      if (!exclude) {
        inclusionRuleExists = true
      }
    }

    return (!inclusionRuleExists || included) && !excluded
  }
}

export class AIOptions {
  model: string
  tokenLimits: TokenLimits

  constructor(model = 'gpt-3.5-turbo', tokenLimits: TokenLimits | null = null) {
    this.model = model
    if (tokenLimits != null) {
      this.tokenLimits = tokenLimits
    } else {
      this.tokenLimits = new TokenLimits(model)
    }
  }
}
