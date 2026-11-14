import { BaseReverseTenant, ReverseTenantHooks } from '@famir/reverse-app'

export class BrowserleaksTenant extends BaseReverseTenant {
  readonly targetLabel = 'browserleaks'

  init(): this {
    return this
  }

  readonly hooks: ReverseTenantHooks = {
    transform: async (ctx, next) => {
      const target = this.getState(ctx, 'target')
      const message = this.getState(ctx, 'message')

      message
        .addRewriteUrlContentTypes(['text/html', 'text/css', 'application/javascript'])
        .addContentTypes('html', ['text/html'])
        .addContentTypes('javascript', ['application/javascript'])
        .addResponseBodyInterceptor(this.targetLabel, () => {
          if (message.isRoute('GET', '/')) {
            if (message.status.isSuccess() && message.isResponseContentType('html')) {
              message.decorateResponseBodyHtml(($) => {
                $('link[rel=icon]').remove()
                $('link[rel=apple-touch-icon]').remove()
              })
            } else {
              this.logger.warn(`Message unexpected response body`, {
                tenant: this.targetLabel,
                reason: `Wrong response status or content-type`,
                //dump: message.dump(),
              })
            }
          }

          if (message.isRoute('GET', '/js/tls.js')) {
            if (message.status.isSuccess() && message.isResponseContentType('javascript')) {
              message.decorateResponseBodyText((text) => {
                return text.replaceAll(
                  `"${target.donorProtocol}//tls1"+e+".${target.donorDomain}"`,
                  `"${target.mirrorProtocol}//tls1"+e+".${target.mirrorDomain}:${target.mirrorPort.toString()}"`
                )
              })
            } else {
              this.logger.warn(`Message unexpected response body`, {
                tenant: this.targetLabel,
                reason: `Wrong response status or content-type`,
                //dump: message.dump(),
              })
            }
          }
        })

      await next()
    },
  }
}
