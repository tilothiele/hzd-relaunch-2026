export default [
  {
    method: "GET",
    path: "/",
    handler: "controller.index",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/reports/users",
    handler: "controller.userReport",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/reports/breeders",
    handler: "controller.breederReport",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/geolocation-sync/trigger",
    handler: "geolocation-sync.trigger",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/geolocation-sync/status",
    handler: "geolocation-sync.status",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/litters/reminder-settings",
    handler: "litter-reminder.defaults",
    config: {
      policies: [],
    },
  },
  {
    method: "POST",
    path: "/litters/send-reminder",
    handler: "litter-reminder.send",
    config: {
      policies: [],
    },
  },
  {
    method: "POST",
    path: "/chromosoft/import-strapi-daten",
    handler: "import-strapi-daten.import_strapi_daten",
    config: {
      policies: [],
    },
  },
  {
    method: "POST",
    path: "/chromosoft/import-strapi-daten/abort",
    handler: "import-strapi-daten.abort",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/chromosoft/import-strapi-daten/status",
    handler: "import-strapi-daten.status",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/chromosoft/import-strapi-daten/log",
    handler: "import-strapi-daten.downloadLog",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/chromosoft/importer-config",
    handler: "import-strapi-daten.getImporterConfig",
    config: {
      policies: [],
    },
  },
  {
    method: "PUT",
    path: "/chromosoft/importer-config",
    handler: "import-strapi-daten.saveImporterConfig",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/search/status",
    handler: "search-index.status",
    config: {
      policies: [],
    },
  },
  {
    method: "POST",
    path: "/search/reindex",
    handler: "search-index.reindex",
    config: {
      policies: [],
    },
  },
  {
    method: "POST",
    path: "/txt-export",
    handler: "txt-export.start",
    config: {
      policies: [],
    },
  },
  {
    method: "POST",
    path: "/txt-export/abort",
    handler: "txt-export.abort",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/txt-export/status",
    handler: "txt-export.status",
    config: {
      policies: [],
    },
  },
  {
    method: "GET",
    path: "/txt-export/download",
    handler: "txt-export.download",
    config: {
      policies: [],
    },
  },
];