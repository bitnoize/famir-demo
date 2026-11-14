import { BaseReverseTenant, ReverseTenantHooks } from '@famir/reverse-app'

export class TypinksSseTenant extends BaseReverseTenant {
  readonly targetLabel = 'typinks-sse'

  init(): this {
    return this
  }

  readonly hooks: ReverseTenantHooks = {
    'well-known': async (ctx, next) => {
      const target = this.getState(ctx, 'target')
      const message = this.getState(ctx, 'message')

      target.appendFlag('no-cloaking-site')

      if (ctx.isRoute('GET', '/api/story')) {
        message.type = 'normal-stream-response'

        target.appendFlag('analyze')
      }

      await next()
    },

    'transform': async (ctx, next) => {
      const message = this.getState(ctx, 'message')

      message.addRewriteUrlContentTypes(['text/html'])

      await next()
    },
  }
}
