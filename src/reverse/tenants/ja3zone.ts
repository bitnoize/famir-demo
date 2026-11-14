import { BaseReverseTenant, ReverseTenantHooks } from '@famir/reverse-app'

export class Ja3zoneTenant extends BaseReverseTenant {
  readonly targetLabel = 'ja3zone'

  init(): this {
    return this
  }

  readonly hooks: ReverseTenantHooks = {
    transform: async (ctx, next) => {
      const message = this.getState(ctx, 'message')

      message
        .addRewriteUrlContentTypes(['text/html', 'application/javascript'])
        .addContentTypes('html', ['text/html'])
        .addResponseBodyInterceptor(this.targetLabel, () => {
          if (message.isRoute('GET', ['/', '/check', '/info'])) {
            if (message.status.isSuccess() && message.isResponseContentType('html')) {
              message.decorateResponseBodyHtml(($) => {
                $('script[src^=https://www.googletagmanager.com]').remove()
                $('script[src^=https://static.cloudflareinsights.com]').remove()
                $('link[rel=icon]').remove()
              })
            } else {
              this.logger.warn(`Message unexpected response body`, {
                tenant: this.targetLabel,
                reason: `Wrong response status or content-type`,
                //message: message.dump(),
              })
            }
          }
        })

      await next()
    },
  }
}
