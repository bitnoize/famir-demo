import { BaseReverseTenant, ReverseTenantHooks } from '@famir/reverse-app'

export class HackernewsTenant extends BaseReverseTenant {
  readonly targetLabel = 'hackernews'

  init(): this {
    return this
  }

  readonly hooks: ReverseTenantHooks = {
    'well-known': async (ctx, next) => {
      const target = this.getState(ctx, 'target')

      if (ctx.isRoute('POST', '/logout')) {
        ctx.status.set(302)

        ctx.responseHeaders.merge({
          'Location': '/',
          'Referrer-Policy': 'no-referrer',
        })

        await ctx.sendResponse()

        return
      }

      if (ctx.method.is('POST')) {
        target.appendFlag('analyze')
      }

      await next()
    },

    'transform': async (ctx, next) => {
      const message = this.getState(ctx, 'message')

      message
        .addRewriteUrlContentTypes(['text/html'])
        .addContentTypes('html', ['text/html'])
        .addContentTypes('urlEncoded', ['application/x-www-form-urlencoded'])
        .addRequestBodyInterceptor(this.targetLabel, () => {
        })
        .addResponseBodyInterceptor(this.targetLabel, () => {
        })

      await next()
    },
  }
}
