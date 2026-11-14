import { BaseReverseTenant, ReverseTenantHooks } from '@famir/reverse-app'

export class ImpersonateFpTenant extends BaseReverseTenant {
  readonly targetLabel = 'impersonate-fp'

  init(): this {
    return this
  }

  readonly hooks: ReverseTenantHooks = {
    transform: async (ctx, next) => {
      const message = this.getState(ctx, 'message')

      message.addRewriteUrlContentTypes(['text/html'])

      await next()
    },
  }
}
