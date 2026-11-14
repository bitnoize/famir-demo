import { DIComposer } from '@famir/common'
import {
  CampaignController,
  CampaignService,
  LureController,
  LureService,
  MessageController,
  MessageService,
  ProxyController,
  ProxyService,
  RedirectorController,
  RedirectorService,
  SessionController,
  SessionService,
  SystemController,
  SystemService,
  TargetController,
  TargetService,
} from '@famir/console-app'

export const main: DIComposer = (container) => {
  loadControllers(container)

  useMiddleware(container)
}

const loadControllers: DIComposer = (container) => {
  SystemService.register(container)
  SystemController.register(container)

  CampaignService.register(container)
  CampaignController.register(container)

  ProxyService.register(container)
  ProxyController.register(container)

  TargetService.register(container)
  TargetController.register(container)

  RedirectorService.register(container)
  RedirectorController.register(container)

  LureService.register(container)
  LureController.register(container)

  SessionService.register(container)
  SessionController.register(container)

  MessageService.register(container)
  MessageController.register(container)
}

const useMiddleware: DIComposer = (container) => {
  SystemController.resolve(container).main()
  CampaignController.resolve(container).main()
  ProxyController.resolve(container).main()
  TargetController.resolve(container).main()
  RedirectorController.resolve(container).main()
  LureController.resolve(container).main()
  SessionController.resolve(container).main()
  MessageController.resolve(container).main()
}
