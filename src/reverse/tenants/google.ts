import { JSONSchemaType, safeBase64Decode, safeBase64Encode } from '@famir/common'
import { BaseReverseTenant, ReverseTenantHooks } from '@famir/reverse-app'

export class GoogleWwwTenant extends BaseReverseTenant {
  readonly targetLabel = 'google-www'

  init(): this {
    this.validator.addSchema('reverse-google-recaptcha-anchor', googleRecaptchaAnchorSchema)

    return this
  }

  readonly hooks: ReverseTenantHooks = {
    transform: async (ctx, next) => {
      const targets = this.getState(ctx, 'targets')
      const message = this.getState(ctx, 'message')

      message
        .addRewriteUrlExtraSchemes()
        .addRewriteUrlContentTypes(['text/html', 'text/javascript'])
        .addRequestHeadInterceptor(this.targetLabel, () => {
          if (message.isRoute('GET', /^\/recaptcha\/.+\/anchor$/)) {
            if (!message.status.isSuccess()) {
              const urlParams = message.url.getQueryString()

              this.validateRecaptchaAnchor(urlParams)

              const oldHost = safeBase64Decode(urlParams.co).toString()
              const newHost = message.rewriteUrl(oldHost, true, targets)

              urlParams.co = safeBase64Encode(Buffer.from(newHost))

              message.url.setQueryString(urlParams)
            } else {
              this.logger.warn(`Message unexpected request header`, {
                tenant: this.targetLabel,
                reason: `Wrong response status`,
                //message: message.dump(),
              })
            }
          }
        })

      await next()
    },
  }

  protected validateRecaptchaAnchor(value: unknown): asserts value is GoogleRecaptchaAnchor {
    this.validator.assertSchema<GoogleRecaptchaAnchor>('reverse-google-recaptcha-anchor', value)
  }
}

interface GoogleRecaptchaAnchor {
  co: string
}

const googleRecaptchaAnchorSchema: JSONSchemaType<GoogleRecaptchaAnchor> = {
  type: 'object',
  required: ['co'],
  properties: {
    co: {
      type: 'string',
    },
  },
  additionalProperties: true,
} as const
