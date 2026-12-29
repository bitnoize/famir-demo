import { DIComposer } from '@famir/common'
import {
  AuthorizeController,
  AuthorizeService,
  CompleteController,
  CompleteService,
  ForwardController,
  ForwardService,
  ReverseTenantSwitch,
  SetupMirrorController,
  SetupMirrorService,
  TransformController,
  WellKnownController,
} from '@famir/reverse-app'
import {
  BrowserleaksTenant,
  GoogleWwwTenant,
  HackernewsTenant,
  HttpbinTenant,
  ImpersonateFpTenant,
  Ja3zoneTenant,
  TypinksSseTenant,
  WebsocketEchoTenant,
} from './tenants/index.js'

export const main: DIComposer = (container) => {
  ReverseTenantSwitch.register(container, [
    HttpbinTenant,
    BrowserleaksTenant,
    Ja3zoneTenant,
    GoogleWwwTenant,
    HackernewsTenant,
    ImpersonateFpTenant,
    TypinksSseTenant,
    WebsocketEchoTenant,
  ])

  SetupMirrorService.register(container)
  SetupMirrorController.register(container)

  WellKnownController.register(container)

  AuthorizeService.register(container)
  AuthorizeController.register(container)

  TransformController.register(container)

  ForwardService.register(container)
  ForwardController.register(container)

  CompleteService.register(container)
  CompleteController.register(container)

  SetupMirrorController.resolve(container).main().hook()
  WellKnownController.resolve(container).main().hook()
  AuthorizeController.resolve(container).main().hook()
  TransformController.resolve(container).main().hook()
  ForwardController.resolve(container).main().hook()
  CompleteController.resolve(container).main().hook()
}
