export const ERROR_MODULES = {
  gateway: {
    entity: "Gateway",
  },
  extensions: {
    entity: "Extension",
  },
  destination: {
    entity: "Destination",
  },
  announcement: {
    entity: "Announcement",
  },
  routes: {
    entity: "Route",
  },
  inbound: {
    entity: "Inbound",
  },
  queue: {
    entity: "Queue",
  },
  outbound: {
    entity: "Outbound",
  },
  callBlock: {
    entity: "Call block",
  },
  callCenterAgent: {
    entity: "Call center agent",
  },
  conferenceCenter: {
    entity: "Conference center",
  },
  conference: {
    entity: "Conference",
  },
  plans: {
    entity: "plan",
    prefix: "This",
  },
} as const;

export type ErrorModule = keyof typeof ERROR_MODULES;

export const getDuplicateMessage = (module: ErrorModule): string => {
  const config = ERROR_MODULES[module];

  if ("prefix" in config) {
    return `${config.prefix} ${config.entity} already exists under this domain`;
  }

  return `${config.entity} already exists under this domain`;
};
