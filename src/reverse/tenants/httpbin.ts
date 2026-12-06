import { JSONSchemaType } from '@famir/common'
import { HttpMethod } from '@famir/domain'
import { BaseReverseTenant, ReverseTenantHooks } from '@famir/reverse-app'

export class HttpbinTenant extends BaseReverseTenant {
  readonly targetLabel = 'httpbin'

  init(): this {
    this.validator.addSchema('reverse-httpbin-spec', httpbinSpecSchema)

    return this
  }

  readonly hooks: ReverseTenantHooks = {
    'well-known': async (ctx, next) => {
      const target = this.getState(ctx, 'target')
      const message = this.getState(ctx, 'message')

      target.appendFlag('no-cloaking-site')

      if (httpbinStreamRequestRoutes.some((args) => ctx.isRoute(...args))) {
        message.type = 'normal-stream-request'
      } else if (httpbinStreamResponseRoutes.some((args) => ctx.isRoute(...args))) {
        message.type = 'normal-stream-response'
      }

      if (httpbinInterestRoutes.some((args) => ctx.isRoute(...args))) {
        target.appendFlag('analyze')
      }

      await next()
    },

    'transform': async (ctx, next) => {
      const target = this.getState(ctx, 'target')
      const message = this.getState(ctx, 'message')

      message
        .addRewriteUrlContentTypes(['text/html'])
        .addContentTypes('html', ['text/html'])
        .addContentTypes('json', ['application/json'])
        .addResponseBodyInterceptor(this.targetLabel, () => {
          if (message.isRoute('GET', '/')) {
            if (message.status.isSuccess() && message.isResponseContentType('html')) {
              message.decorateResponseBodyHtml(($) => {
                $('title').text('fake-httpbin')
                $('.title').text('fake-httpbin')
              })
            } else {
              this.logger.warn(`Message unexpected response body`, {
                tenant: this.targetLabel,
                reason: `Wrong response status or content-type`,
                //dump: message.dump(),
              })
            }
          } else if (message.isRoute('GET', '/spec.json')) {
            if (message.status.isSuccess() && message.isResponseContentType('json')) {
              message.decorateResponseBodyJson((json) => {
                this.validateSpec(json)

                json.host = target.mirrorHost
                json.info.title = 'fake-httpbin'
              })
            } else {
              this.logger.warn(`Message unexpected response body`, {
                reason: `Wrong response status or content-type`,
                tenant: {
                  targetLabel: this.targetLabel,
                  hook: 'transform',
                },
              })
            }
          }
        })

      await next()
    },
  }

  private validateSpec(value: unknown): asserts value is HttpbinSpec {
    this.validator.assertSchema<HttpbinSpec>('reverse-httpbin-spec', value)
  }
}

const httpbinStreamRequestRoutes: [HttpMethod | HttpMethod[], string | RegExp][] = []

const httpbinStreamResponseRoutes: [HttpMethod | HttpMethod[], string | RegExp][] = [
  [['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], /^\/delay\//],
  ['GET', '/drip'],
  ['GET', /^\/range\//],
  ['GET', /^\/stream-bytes\//],
  ['GET', /^\/stream\//],
]

const httpbinInterestRoutes: [HttpMethod | HttpMethod[], string | RegExp][] = [
  ['GET', /^\/absolute-redirect\//],
  [['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], '/anything'],
  [['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], /^\/anything\//],
  ['GET', /^\/base64\//],
  ['GET', /^\/basic-auth\//],
  ['GET', '/bearer'],
  ['GET', '/brotli'],
  ['GET', /^\/bytes\//],
  ['GET', '/cache'],
  ['GET', /^\/cache\//],
  ['GET', '/cookies'],
  ['GET', '/cookies/delete'],
  ['GET', '/cookies/set'],
  ['GET', /^\/cookies\/set\//],
  ['GET', '/deflate'],
  [['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], /^\/delay\//],
  ['DELETE', '/delete'],
  ['GET', '/deny'],
  ['GET', /^\/digest-auth\//],
  ['GET', '/drip'],
  ['GET', '/encoding/utf8'],
  ['GET', /^\/etag\//],
  ['GET', '/get'],
  ['GET', '/gzip'],
  ['GET', '/headers'],
  ['GET', /^\/hidden-basic-auth\//],
  ['GET', '/html'],
  ['GET', '/image'],
  ['GET', /^\/image\//],
  ['GET', '/ip'],
  ['GET', '/json'],
  ['GET', /^\/links\//],
  ['PATCH', '/patch'],
  ['POST', '/post'],
  ['PUT', '/put'],
  ['GET', /^\/range\//],
  [['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], '/redirect-to'],
  ['GET', /^\/redirect\//],
  ['GET', /^\/relative-redirect\//],
  [['GET', 'POST'], /^\/response-headers\//],
  //['GET','/robots.txt'],
  [['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], /^\/status\//],
  ['GET', /^\/stream-bytes\//],
  ['GET', /^\/stream\//],
  ['GET', '/user-agent'],
  ['GET', '/uuid'],
  ['GET', '/xml'],
]

interface HttpbinSpec {
  basePath: string
  host: string
  info: {
    title: string
    version: string
    summary?: string | null | undefined
    description?: string | null | undefined
    contact?: object | null | undefined
    license?: object | null | undefined
  }
}

const httpbinSpecSchema: JSONSchemaType<HttpbinSpec> = {
  type: 'object',
  required: ['basePath', 'host', 'info'],
  properties: {
    basePath: {
      type: 'string',
    },
    host: {
      type: 'string',
    },
    info: {
      type: 'object',
      required: ['title', 'version'],
      properties: {
        title: {
          type: 'string',
        },
        version: {
          type: 'string',
        },
        summary: {
          type: 'string',
          nullable: true,
        },
        description: {
          type: 'string',
          nullable: true,
        },
        contact: {
          type: 'object',
          required: [],
          additionalProperties: true,
          nullable: true,
        },
        license: {
          type: 'object',
          required: [],
          additionalProperties: true,
          nullable: true,
        },
      },
    },
  },
  additionalProperties: true,
} as const
