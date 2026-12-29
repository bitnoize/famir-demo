import { BaseReverseTenant, ReverseTenantHooks } from '@famir/reverse-app'

export class WebsocketEchoTenant extends BaseReverseTenant {
  readonly targetLabel = 'websocket-echo'

  init(): this {
    return this
  }

  readonly hooks: ReverseTenantHooks = {
    'setup-mirror': async (ctx, next) => {
      const target = this.getState(ctx, 'target')

      target.appendFlag('no-cloaking-site')

      await next()
    },

    'well-known': async (ctx, next) => {
      const target = this.getState(ctx, 'target')

      if (ctx.mode === 'websocket') {
        if (ctx.isRoute('GET', '/')) {
          target.appendFlag('analyze')
        }
      }

      await next()
    },

  }
}
