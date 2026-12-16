import type { Schema, Struct } from '@strapi/strapi';

export interface AdminApiToken extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_api_tokens';
  info: {
    description: '';
    displayName: 'Api Token';
    name: 'Api Token';
    pluralName: 'api-tokens';
    singularName: 'api-token';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    accessKey: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    adminPermissions: Schema.Attribute.Relation<
      'oneToMany',
      'admin::permission'
    >;
    adminUserOwner: Schema.Attribute.Relation<'manyToOne', 'admin::user'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }> &
      Schema.Attribute.DefaultTo<''>;
    encryptedKey: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    expiresAt: Schema.Attribute.DateTime;
    kind: Schema.Attribute.Enumeration<['content-api', 'admin']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'content-api'>;
    lastUsedAt: Schema.Attribute.DateTime;
    lifespan: Schema.Attribute.BigInteger;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::api-token'> &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    permissions: Schema.Attribute.Relation<
      'oneToMany',
      'admin::api-token-permission'
    >;
    publishedAt: Schema.Attribute.DateTime;
    type: Schema.Attribute.Enumeration<['read-only', 'full-access', 'custom']> &
      Schema.Attribute.DefaultTo<'read-only'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminApiTokenPermission extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_api_token_permissions';
  info: {
    description: '';
    displayName: 'API Token Permission';
    name: 'API Token Permission';
    pluralName: 'api-token-permissions';
    singularName: 'api-token-permission';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'admin::api-token-permission'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    token: Schema.Attribute.Relation<'manyToOne', 'admin::api-token'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminAuditLog extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_audit_logs';
  info: {
    displayName: 'Audit Log';
    pluralName: 'audit-logs';
    singularName: 'audit-log';
  };
  options: {
    draftAndPublish: false;
    timestamps: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String & Schema.Attribute.Required;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    date: Schema.Attribute.DateTime & Schema.Attribute.Required;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::audit-log'> &
      Schema.Attribute.Private;
    payload: Schema.Attribute.JSON;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    user: Schema.Attribute.Relation<'oneToOne', 'admin::user'>;
  };
}

export interface AdminPermission extends Struct.CollectionTypeSchema {
  collectionName: 'admin_permissions';
  info: {
    description: '';
    displayName: 'Permission';
    name: 'Permission';
    pluralName: 'permissions';
    singularName: 'permission';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    actionParameters: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<{}>;
    apiToken: Schema.Attribute.Relation<'manyToOne', 'admin::api-token'>;
    conditions: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<[]>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::permission'> &
      Schema.Attribute.Private;
    properties: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<{}>;
    publishedAt: Schema.Attribute.DateTime;
    role: Schema.Attribute.Relation<'manyToOne', 'admin::role'>;
    subject: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminRole extends Struct.CollectionTypeSchema {
  collectionName: 'admin_roles';
  info: {
    description: '';
    displayName: 'Role';
    name: 'Role';
    pluralName: 'roles';
    singularName: 'role';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    code: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::role'> &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    permissions: Schema.Attribute.Relation<'oneToMany', 'admin::permission'>;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    users: Schema.Attribute.Relation<'manyToMany', 'admin::user'>;
  };
}

export interface AdminSession extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_sessions';
  info: {
    description: 'Session Manager storage';
    displayName: 'Session';
    name: 'Session';
    pluralName: 'sessions';
    singularName: 'session';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
    i18n: {
      localized: false;
    };
  };
  attributes: {
    absoluteExpiresAt: Schema.Attribute.DateTime & Schema.Attribute.Private;
    childId: Schema.Attribute.String & Schema.Attribute.Private;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    deviceId: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Private;
    expiresAt: Schema.Attribute.DateTime &
      Schema.Attribute.Required &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::session'> &
      Schema.Attribute.Private;
    metadata: Schema.Attribute.JSON & Schema.Attribute.Private;
    origin: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    sessionId: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Private &
      Schema.Attribute.Unique;
    status: Schema.Attribute.String & Schema.Attribute.Private;
    type: Schema.Attribute.String & Schema.Attribute.Private;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    userId: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Private;
  };
}

export interface AdminTransferToken extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_transfer_tokens';
  info: {
    description: '';
    displayName: 'Transfer Token';
    name: 'Transfer Token';
    pluralName: 'transfer-tokens';
    singularName: 'transfer-token';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    accessKey: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }> &
      Schema.Attribute.DefaultTo<''>;
    expiresAt: Schema.Attribute.DateTime;
    lastUsedAt: Schema.Attribute.DateTime;
    lifespan: Schema.Attribute.BigInteger;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'admin::transfer-token'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    permissions: Schema.Attribute.Relation<
      'oneToMany',
      'admin::transfer-token-permission'
    >;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminTransferTokenPermission
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_transfer_token_permissions';
  info: {
    description: '';
    displayName: 'Transfer Token Permission';
    name: 'Transfer Token Permission';
    pluralName: 'transfer-token-permissions';
    singularName: 'transfer-token-permission';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'admin::transfer-token-permission'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    token: Schema.Attribute.Relation<'manyToOne', 'admin::transfer-token'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminUser extends Struct.CollectionTypeSchema {
  collectionName: 'admin_users';
  info: {
    description: '';
    displayName: 'User';
    name: 'User';
    pluralName: 'users';
    singularName: 'user';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    apiTokens: Schema.Attribute.Relation<'oneToMany', 'admin::api-token'> &
      Schema.Attribute.Private;
    blocked: Schema.Attribute.Boolean &
      Schema.Attribute.Private &
      Schema.Attribute.DefaultTo<false>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    email: Schema.Attribute.Email &
      Schema.Attribute.Required &
      Schema.Attribute.Private &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 6;
      }>;
    firstname: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    isActive: Schema.Attribute.Boolean &
      Schema.Attribute.Private &
      Schema.Attribute.DefaultTo<false>;
    lastname: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::user'> &
      Schema.Attribute.Private;
    password: Schema.Attribute.Password &
      Schema.Attribute.Private &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 6;
      }>;
    preferedLanguage: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    registrationToken: Schema.Attribute.String & Schema.Attribute.Private;
    resetPasswordToken: Schema.Attribute.String & Schema.Attribute.Private;
    resetPasswordTokenExpiresAt: Schema.Attribute.DateTime &
      Schema.Attribute.Private;
    roles: Schema.Attribute.Relation<'manyToMany', 'admin::role'> &
      Schema.Attribute.Private;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    username: Schema.Attribute.String;
  };
}

export interface ApiAdventCalendarAdventCalendar
  extends Struct.CollectionTypeSchema {
  collectionName: 'advent_calendars';
  info: {
    displayName: 'AdventCalendar';
    pluralName: 'advent-calendars';
    singularName: 'advent-calendar';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    AdventDay: Schema.Attribute.Component<'blocks.advent-day', true>;
    Ankuendigung: Schema.Attribute.Blocks;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Description: Schema.Attribute.String;
    Hintergrundfarbe: Schema.Attribute.String &
      Schema.Attribute.CustomField<'plugin::color-picker.color'>;
    Jahr: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 2099;
          min: 2026;
        },
        number
      >;
    KalenderPlatzhalter: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    KalenderPlatzhalterAiNote: Schema.Attribute.Enumeration<
      ['AiGenerated', 'AiModified']
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::advent-calendar.advent-calendar'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    SchlussBild: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    SchlussBildAiNote: Schema.Attribute.Enumeration<
      ['AiGenerated', 'AiModified']
    >;
    SchlussGruesse: Schema.Attribute.Blocks;
    TageNachlauf: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 30;
          min: 2;
        },
        number
      > &
      Schema.Attribute.DefaultTo<14>;
    TageVorlauf: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 30;
          min: 0;
        },
        number
      > &
      Schema.Attribute.DefaultTo<10>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiAnnouncementAnnouncement
  extends Struct.CollectionTypeSchema {
  collectionName: 'announcements';
  info: {
    displayName: 'Announcement';
    pluralName: 'announcements';
    singularName: 'announcement';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    AnnouncementContent: Schema.Attribute.Text &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 5;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    LinkUrl: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::announcement.announcement'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    VisibilityDays: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 30;
          min: 1;
        },
        number
      > &
      Schema.Attribute.DefaultTo<7>;
  };
}

export interface ApiAuthorAuthor extends Struct.CollectionTypeSchema {
  collectionName: 'authors';
  info: {
    displayName: 'Author';
    pluralName: 'authors';
    singularName: 'author';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    AcademicTitle: Schema.Attribute.String;
    AuthorIntroduction: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    AuthorsImageGallery: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios',
      true
    >;
    Avatar: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    Bio: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    DateOfBirth: Schema.Attribute.Date;
    DisplayName: Schema.Attribute.String;
    EmailAddress: Schema.Attribute.Email;
    ExternalPublication: Schema.Attribute.Component<
      'links.action-button',
      true
    >;
    FirstName: Schema.Attribute.String;
    HzdMember: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    LastName: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::author.author'
    > &
      Schema.Attribute.Private;
    Phone: Schema.Attribute.String;
    Profession: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    Sex: Schema.Attribute.Enumeration<['Male', 'Female']>;
    Slug: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiBlackBoardBlackBoard extends Struct.CollectionTypeSchema {
  collectionName: 'black_boards';
  info: {
    displayName: 'BlackBoard';
    pluralName: 'black-boards';
    singularName: 'black-board';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    BBDescription: Schema.Attribute.Blocks;
    BBHeadline: Schema.Attribute.String;
    BlackBoardEntry: Schema.Attribute.Component<'blocks.bb-entry', true>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::black-board.black-board'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiCalendarEntryCalendarEntry
  extends Struct.CollectionTypeSchema {
  collectionName: 'calendar_entries';
  info: {
    displayName: 'CalendarEntry';
    pluralName: 'calendar-entries';
    singularName: 'calendar-entry';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    AnmeldeLink: Schema.Attribute.String;
    AnmeldeLinkVisibleFrom: Schema.Attribute.DateTime;
    calendar: Schema.Attribute.Relation<'oneToOne', 'api::calendar.calendar'>;
    CalendarDocument: Schema.Attribute.Component<
      'calendar.calendar-document',
      true
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Date: Schema.Attribute.Date & Schema.Attribute.Required;
    DateTo: Schema.Attribute.Date;
    Description: Schema.Attribute.Text;
    DueDate: Schema.Attribute.DateTime;
    ErgebnisLink: Schema.Attribute.String;
    ErgebnisLinkVisibleFrom: Schema.Attribute.DateTime;
    ErgebnisText: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    FlagHide: Schema.Attribute.Boolean;
    form: Schema.Attribute.Relation<'oneToOne', 'api::form.form'>;
    Headline: Schema.Attribute.String & Schema.Attribute.Required;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::calendar-entry.calendar-entry'
    > &
      Schema.Attribute.Private;
    LongDescription: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    publishedAt: Schema.Attribute.DateTime;
    Region: Schema.Attribute.Enumeration<
      ['NORD', 'OST', 'MITTE', 'SUED', 'WEST', 'HZD', 'VDH', 'RZV']
    >;
    Time: Schema.Attribute.Time;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    VisibleFrom: Schema.Attribute.DateTime;
    VisibleTo: Schema.Attribute.DateTime;
  };
}

export interface ApiCalendarCalendar extends Struct.CollectionTypeSchema {
  collectionName: 'calendars';
  info: {
    displayName: 'Calendar';
    pluralName: 'calendars';
    singularName: 'calendar';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    ColorSchema: Schema.Attribute.Enumeration<
      ['Violet', 'Gruen', 'Pink', 'Rot', 'Gelb', 'Hellgrau']
    > &
      Schema.Attribute.Required;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::calendar.calendar'
    > &
      Schema.Attribute.Private;
    Name: Schema.Attribute.String & Schema.Attribute.Required;
    Ord: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiChampionChampion extends Struct.CollectionTypeSchema {
  collectionName: 'champions';
  info: {
    displayName: 'Champion';
    pluralName: 'champions';
    singularName: 'champion';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    ChampinAvatar: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    ChampionshipTitles: Schema.Attribute.Blocks;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    DateOfChampionship: Schema.Attribute.Date;
    DisplayName: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 255;
      }>;
    hzd_plugin_dog: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::hzd-plugin.dog'
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::champion.champion'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiContactGroupContactGroup
  extends Struct.CollectionTypeSchema {
  collectionName: 'contact_groups';
  info: {
    displayName: 'ContactGroup';
    pluralName: 'contact-groups';
    singularName: 'contact-group';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    ContactGroupName: Schema.Attribute.String;
    contacts: Schema.Attribute.Relation<'oneToMany', 'api::contact.contact'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    DetailsLink: Schema.Attribute.Component<'links.action-button', true>;
    GroupDescription: Schema.Attribute.Blocks;
    GroupImage: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::contact-group.contact-group'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiContactContact extends Struct.CollectionTypeSchema {
  collectionName: 'contacts';
  info: {
    displayName: 'Contact';
    pluralName: 'contacts';
    singularName: 'contact';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    avatar: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    contact_group: Schema.Attribute.Relation<
      'manyToOne',
      'api::contact-group.contact-group'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Email1: Schema.Attribute.Email;
    Email2: Schema.Attribute.Email;
    Headline: Schema.Attribute.String;
    Introduction: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::contact.contact'
    > &
      Schema.Attribute.Private;
    member: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    Name: Schema.Attribute.String;
    Phone: Schema.Attribute.String;
    position: Schema.Attribute.Integer;
    publishedAt: Schema.Attribute.DateTime;
    Street: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    ZipCity: Schema.Attribute.String;
  };
}

export interface ApiCsDogCsDog extends Struct.CollectionTypeSchema {
  collectionName: 'cs_dogs';
  info: {
    displayName: 'CS_Dog';
    pluralName: 'cs-dogs';
    singularName: 'cs-dog';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    AnmerkungenSonstBefundeNichtAuswertbar: Schema.Attribute.Text;
    AnmerkungenSonstBefundeNichtAuswertbarAge: Schema.Attribute.Text;
    AnmerkungenSonstBefundeNichtAuswertbarDate: Schema.Attribute.Text;
    Augenuntersuchung: Schema.Attribute.Text;
    AugenuntersuchungAge: Schema.Attribute.Text;
    AugenuntersuchungDate: Schema.Attribute.Text;
    ChipNumber: Schema.Attribute.Text;
    Color: Schema.Attribute.Text;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    DateOfBirth: Schema.Attribute.Text;
    DateOfDeath: Schema.Attribute.Text;
    Fertile: Schema.Attribute.Text;
    FullName: Schema.Attribute.Text;
    FullnameDam: Schema.Attribute.Text;
    FullnameSire: Schema.Attribute.Text;
    Gebiss: Schema.Attribute.Text;
    GebissAge: Schema.Attribute.Text;
    GebissDate: Schema.Attribute.Text;
    Generation: Schema.Attribute.Integer & Schema.Attribute.Required;
    GentestSod1: Schema.Attribute.Text;
    GentestSod1Age: Schema.Attribute.Text;
    GentestSod1Date: Schema.Attribute.Text;
    GivenName: Schema.Attribute.Text;
    Hd: Schema.Attribute.Text;
    HdAge: Schema.Attribute.Text;
    HdDate: Schema.Attribute.Text;
    HdG: Schema.Attribute.Text;
    HdGAge: Schema.Attribute.Text;
    HdGDate: Schema.Attribute.Text;
    Herzuntersuchung: Schema.Attribute.Text;
    HerzuntersuchungAge: Schema.Attribute.Text;
    HerzuntersuchungDate: Schema.Attribute.Text;
    HerzuntersuchungKeinZertifizierterArztDesCc: Schema.Attribute.Text;
    HerzuntersuchungKeinZertifizierterArztDesCcAge: Schema.Attribute.Text;
    HerzuntersuchungKeinZertifizierterArztDesCcDate: Schema.Attribute.Text;
    IdAnimal: Schema.Attribute.Text;
    IdBreeder: Schema.Attribute.Text;
    IdOwner: Schema.Attribute.Text;
    JugendkoerungHzd: Schema.Attribute.Text;
    JugendkoerungHzdAge: Schema.Attribute.Text;
    JugendkoerungHzdDate: Schema.Attribute.Text;
    KoerungHzd: Schema.Attribute.Text;
    KoerungHzdAge: Schema.Attribute.Text;
    KoerungHzdDate: Schema.Attribute.Text;
    KoerungHzdE: Schema.Attribute.Text;
    KoerungHzdEAge: Schema.Attribute.Text;
    KoerungHzdEDate: Schema.Attribute.Text;
    KoerungHzdNichtBestanden: Schema.Attribute.Text;
    KoerungHzdNichtBestandenAge: Schema.Attribute.Text;
    KoerungHzdNichtBestandenDate: Schema.Attribute.Text;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::cs-dog.cs-dog'
    > &
      Schema.Attribute.Private;
    Nabel: Schema.Attribute.Text;
    NabelAge: Schema.Attribute.Text;
    NabelDate: Schema.Attribute.Text;
    NameOfBreedingStation: Schema.Attribute.Text;
    publishedAt: Schema.Attribute.DateTime;
    Richterbericht: Schema.Attribute.Text;
    RichterberichtAge: Schema.Attribute.Text;
    RichterberichtDate: Schema.Attribute.Text;
    Schilddruesentest: Schema.Attribute.Text;
    SchilddruesentestAge: Schema.Attribute.Text;
    SchilddruesentestDate: Schema.Attribute.Text;
    Sex: Schema.Attribute.Text;
    Studbook: Schema.Attribute.Text;
    StudbookNumber: Schema.Attribute.Text;
    StudbookNumberDam: Schema.Attribute.Text;
    StudbookNumberSire: Schema.Attribute.Text;
    UebernahmeInsHzdZuchtbuch: Schema.Attribute.Text;
    UebernahmeInsHzdZuchtbuchAge: Schema.Attribute.Text;
    UebernahmeInsHzdZuchtbuchDate: Schema.Attribute.Text;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    VerhaltenIi: Schema.Attribute.Text;
    VerhaltenIiAge: Schema.Attribute.Text;
    VerhaltenIiDate: Schema.Attribute.Text;
    VerhaltenIii: Schema.Attribute.Text;
    VerhaltenIiiAbbruch: Schema.Attribute.Text;
    VerhaltenIiiAbbruchAge: Schema.Attribute.Text;
    VerhaltenIiiAbbruchDate: Schema.Attribute.Text;
    VerhaltenIiiAge: Schema.Attribute.Text;
    VerhaltenIiiDate: Schema.Attribute.Text;
    VerhaltenIiiE: Schema.Attribute.Text;
    VerhaltenIiiEAge: Schema.Attribute.Text;
    VerhaltenIiiEDate: Schema.Attribute.Text;
    VerhaltenIiiF: Schema.Attribute.Text;
    VerhaltenIiiFAge: Schema.Attribute.Text;
    VerhaltenIiiFDate: Schema.Attribute.Text;
    VerhaltenIiiNichtBestanden: Schema.Attribute.Text;
    VerhaltenIiiNichtBestandenAge: Schema.Attribute.Text;
    VerhaltenIiiNichtBestandenDate: Schema.Attribute.Text;
    VerhaltenIiiZurueckgestellt: Schema.Attribute.Text;
    VerhaltenIiiZurueckgestelltAge: Schema.Attribute.Text;
    VerhaltenIiiZurueckgestelltDate: Schema.Attribute.Text;
    VerhaltenIv: Schema.Attribute.Text;
    VerhaltenIvAge: Schema.Attribute.Text;
    VerhaltenIvDate: Schema.Attribute.Text;
    VerhaltenVeteranen: Schema.Attribute.Text;
    VerhaltenVeteranenAge: Schema.Attribute.Text;
    VerhaltenVeteranenDate: Schema.Attribute.Text;
    Wurfprotokolle: Schema.Attribute.Text;
    WurfprotokolleAge: Schema.Attribute.Text;
    WurfprotokolleDate: Schema.Attribute.Text;
    Zaehne: Schema.Attribute.Text;
    ZaehneAge: Schema.Attribute.Text;
    ZaehneDate: Schema.Attribute.Text;
    ZuchthuendinImZwinger: Schema.Attribute.Text;
    ZuchthuendinImZwingerAge: Schema.Attribute.Text;
    ZuchthuendinImZwingerDate: Schema.Attribute.Text;
    Zuchtzulassung: Schema.Attribute.Text;
    ZuchtzulassungAge: Schema.Attribute.Text;
    ZuchtzulassungDate: Schema.Attribute.Text;
    ZuchtzulassungMitAuflagen: Schema.Attribute.Text;
    ZuchtzulassungMitAuflagenAge: Schema.Attribute.Text;
    ZuchtzulassungMitAuflagenDate: Schema.Attribute.Text;
  };
}

export interface ApiCsMemberCsMember extends Struct.CollectionTypeSchema {
  collectionName: 'cs_members';
  info: {
    displayName: 'CS_Member';
    pluralName: 'cs-members';
    singularName: 'cs-member';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    BankIdentifierCodeBic: Schema.Attribute.Text;
    BreedingStation: Schema.Attribute.Text;
    C01Access: Schema.Attribute.Text;
    City: Schema.Attribute.Text;
    Country: Schema.Attribute.Text;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    DateOfBirth: Schema.Attribute.Text;
    DateOfDeath: Schema.Attribute.Text;
    DateOfJoining: Schema.Attribute.Text;
    DateOfLeaving: Schema.Attribute.Text;
    Email: Schema.Attribute.Text;
    Firstname: Schema.Attribute.Text;
    Generation: Schema.Attribute.Integer & Schema.Attribute.Required;
    GivenNameFirst: Schema.Attribute.Text;
    Iban: Schema.Attribute.Text;
    IdPerson: Schema.Attribute.Text;
    Internet: Schema.Attribute.Text;
    Language: Schema.Attribute.Text;
    Lastname: Schema.Attribute.Text;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::cs-member.cs-member'
    > &
      Schema.Attribute.Private;
    MembershipNumber: Schema.Attribute.Text;
    MembershipStatus: Schema.Attribute.Text;
    Mobile: Schema.Attribute.Text;
    Oblast: Schema.Attribute.Text;
    Organization: Schema.Attribute.Text;
    OtherRoles: Schema.Attribute.Text;
    PersonIsABreeder: Schema.Attribute.Text;
    PersonIsAMember: Schema.Attribute.Text;
    PersonIsAnActiveBreeder: Schema.Attribute.Text;
    PersonIsASubscriber: Schema.Attribute.Text;
    Phone: Schema.Attribute.Text;
    publishedAt: Schema.Attribute.DateTime;
    RoleInAssociation: Schema.Attribute.Text;
    Salutation: Schema.Attribute.Text;
    Street: Schema.Attribute.Text;
    Title: Schema.Attribute.Text;
    TypeOfPerson: Schema.Attribute.Text;
    TypeOfSubscription: Schema.Attribute.Text;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Zipcode: Schema.Attribute.Text;
  };
}

export interface ApiFormInstanceFormInstance
  extends Struct.CollectionTypeSchema {
  collectionName: 'form_instances';
  info: {
    displayName: 'FormInstance';
    pluralName: 'form-instances';
    singularName: 'form-instance';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    ClientIP: Schema.Attribute.String;
    Content: Schema.Attribute.JSON;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    form: Schema.Attribute.Relation<'oneToOne', 'api::form.form'>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::form-instance.form-instance'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiFormForm extends Struct.CollectionTypeSchema {
  collectionName: 'forms';
  info: {
    displayName: 'Form';
    pluralName: 'forms';
    singularName: 'form';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    event_admins: Schema.Attribute.Relation<
      'manyToMany',
      'plugin::users-permissions.user'
    >;
    FormFields: Schema.Attribute.DynamicZone<
      [
        'form.fld-group-separator',
        'form.fld-static-text',
        'form.short-text-input',
        'form.choice',
        'form.boolean-choice',
        'form.email-adress',
        'form.number-input',
        'form.form-submit-button',
        'form.text-area',
        'form.standard-identifiers',
        'form.dog-standard-identifier',
      ]
    >;
    InclPrivacyPolicy: Schema.Attribute.Boolean &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<true>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'api::form.form'> &
      Schema.Attribute.Private;
    loeschempfehlung: Schema.Attribute.Date;
    Name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    SendConfirmationMail: Schema.Attribute.Boolean;
    SuccessEMail: Schema.Attribute.Email;
    SuccessUrl: Schema.Attribute.String;
    ThankYouMessage: Schema.Attribute.Blocks;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiGalleryImageGalleryImage
  extends Struct.CollectionTypeSchema {
  collectionName: 'gallery_images';
  info: {
    displayName: 'GalleryImage';
    pluralName: 'gallery-images';
    singularName: 'gallery-image';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    DateOfPicture: Schema.Attribute.Date & Schema.Attribute.Required;
    DateOfSubmission: Schema.Attribute.Date;
    FeaturedImage: Schema.Attribute.Boolean;
    fit: Schema.Attribute.Enumeration<['cover', 'fill']>;
    GalleryImageMedia: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    ImageDescription: Schema.Attribute.Text;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::gallery-image.gallery-image'
    > &
      Schema.Attribute.Private;
    Photographer: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    PhotographerName: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiGlobalLayoutGlobalLayout extends Struct.SingleTypeSchema {
  collectionName: 'global_layouts';
  info: {
    displayName: 'GlobalLayout';
    pluralName: 'global-layouts';
    singularName: 'global-layout';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    authenticated_page: Schema.Attribute.Relation<'oneToOne', 'api::page.page'>;
    CalendarHeader: Schema.Attribute.Component<
      'blocks.simple-hero-section',
      false
    >;
    Copyright: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    datenschutz: Schema.Attribute.Relation<'oneToOne', 'api::page.page'>;
    DrawerMenu: Schema.Attribute.JSON;
    Footer: Schema.Attribute.Component<'layout.footer', false>;
    GalleryDescription: Schema.Attribute.Blocks;
    Impressum: Schema.Attribute.Relation<'oneToOne', 'api::page.page'>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::global-layout.global-layout'
    > &
      Schema.Attribute.Private;
    Logo: Schema.Attribute.Media<'images'>;
    Menu: Schema.Attribute.JSON;
    MenuStyle: Schema.Attribute.Enumeration<['Classic', 'StickyTransparent']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Classic'>;
    page: Schema.Attribute.Relation<'oneToOne', 'api::page.page'>;
    PartnerLink: Schema.Attribute.Component<'links.partnerl-link', true>;
    publishedAt: Schema.Attribute.DateTime;
    ResultsHeader: Schema.Attribute.Component<
      'blocks.simple-hero-section',
      false
    >;
    SocialLinkFB: Schema.Attribute.String;
    SocialLinkIG: Schema.Attribute.String;
    SocialLinkYT: Schema.Attribute.String;
    SOS: Schema.Attribute.Component<'layout.sos', false>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiHzdFormDefinitionHzdFormDefinition
  extends Struct.CollectionTypeSchema {
  collectionName: 'hzd_form_definitions';
  info: {
    displayName: 'HzdFormDefinition';
    pluralName: 'hzd-form-definitions';
    singularName: 'hzd-form-definition';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    FormDefinitionId: Schema.Attribute.String & Schema.Attribute.Unique;
    FormDescription: Schema.Attribute.Text;
    FormularName: Schema.Attribute.String;
    hzd_form_instances: Schema.Attribute.Relation<
      'oneToMany',
      'api::hzd-form-instance.hzd-form-instance'
    >;
    InitialValue: Schema.Attribute.JSON;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::hzd-form-definition.hzd-form-definition'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Version: Schema.Attribute.Integer;
  };
}

export interface ApiHzdFormInstanceHzdFormInstance
  extends Struct.CollectionTypeSchema {
  collectionName: 'hzd_form_instances';
  info: {
    displayName: 'HzdFormInstance';
    pluralName: 'hzd-form-instances';
    singularName: 'hzd-form-instance';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    ClientIP: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    CreationDate: Schema.Attribute.DateTime;
    Creator: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    FormInstanceId: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    FormInstanceUid: Schema.Attribute.UID<''> & Schema.Attribute.Required;
    hzd_form_definition: Schema.Attribute.Relation<
      'manyToOne',
      'api::hzd-form-definition.hzd-form-definition'
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::hzd-form-instance.hzd-form-instance'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    StateHistory: Schema.Attribute.DynamicZone<
      ['hzd-form.stage-state', 'hzd-form.stage-signature']
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiHzdSettingHzdSetting extends Struct.SingleTypeSchema {
  collectionName: 'hzd_settings';
  info: {
    displayName: 'HZD Settings';
    pluralName: 'hzd-settings';
    singularName: 'hzd-setting';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    CS_Importer_config: Schema.Attribute.JSON;
    DefaultAvatarB: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    DefaultAvatarS: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    DefaultAvatarSM: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    DefaultBreederAvatar: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    DefaultChanpionAvatar: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    DefaultLitterAvatar: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    Finanzverwaltung_HZD: Schema.Attribute.Relation<
      'oneToOne',
      'api::contact.contact'
    >;
    Finanzverwaltung_Mitte: Schema.Attribute.Relation<
      'oneToOne',
      'api::contact.contact'
    >;
    Finanzverwaltung_Nord: Schema.Attribute.Relation<
      'oneToOne',
      'api::contact.contact'
    >;
    Finanzverwaltung_Ost: Schema.Attribute.Relation<
      'oneToOne',
      'api::contact.contact'
    >;
    Finanzverwaltung_Sued: Schema.Attribute.Relation<
      'oneToOne',
      'api::contact.contact'
    >;
    Finanzverwaltung_West: Schema.Attribute.Relation<
      'oneToOne',
      'api::contact.contact'
    >;
    Glaeubiger_Identifikationsnummer: Schema.Attribute.String;
    ImportGenerationCSDogs: Schema.Attribute.Integer;
    ImportGenerationCSMembers: Schema.Attribute.Integer;
    ImportTimestampCSDogs: Schema.Attribute.DateTime;
    ImportTimestampCSMembers: Schema.Attribute.DateTime;
    LitterReminderTemplateId: Schema.Attribute.Integer;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::hzd-setting.hzd-setting'
    > &
      Schema.Attribute.Private;
    ProcessedTimestampCSDogs: Schema.Attribute.DateTime;
    ProcessedTimestampCSMembers: Schema.Attribute.DateTime;
    publishedAt: Schema.Attribute.DateTime;
    ReportEmail: Schema.Attribute.Email;
    TotmeldungEmail: Schema.Attribute.Email;
    TotmeldungTemplateId: Schema.Attribute.Integer;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    WebmasterZuchtCCEmail: Schema.Attribute.Email;
    WebmasterZuchtFromEmail: Schema.Attribute.Email;
  };
}

export interface ApiLocalCummunityLocalCummunity
  extends Struct.CollectionTypeSchema {
  collectionName: 'local_cummunities';
  info: {
    displayName: 'LocalCommunity';
    pluralName: 'local-cummunities';
    singularName: 'local-cummunity';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    CEO: Schema.Attribute.Relation<'oneToOne', 'api::contact.contact'>;
    CEO2: Schema.Attribute.Relation<'oneToOne', 'api::contact.contact'>;
    CFO: Schema.Attribute.Relation<'oneToOne', 'api::contact.contact'>;
    City: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::local-cummunity.local-cummunity'
    > &
      Schema.Attribute.Private;
    Name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    regional_unit: Schema.Attribute.Relation<
      'manyToOne',
      'api::regional-unit.regional-unit'
    >;
    Secretary: Schema.Attribute.Relation<'oneToOne', 'api::contact.contact'>;
    Street: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    ZipCode: Schema.Attribute.String;
  };
}

export interface ApiMerchandisingProductMerchandisingProduct
  extends Struct.CollectionTypeSchema {
  collectionName: 'merchandising_products';
  info: {
    displayName: 'MerchandisingProduct';
    pluralName: 'merchandising-products';
    singularName: 'merchandising-product';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Description: Schema.Attribute.Text;
    Images: Schema.Attribute.Media<'images', true>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::merchandising-product.merchandising-product'
    > &
      Schema.Attribute.Private;
    LongDescription: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor.CKEditor',
        {
          licenseKey: 'GPL';
          output: 'HTML';
          preset: 'standard';
        }
      >;
    MaxOrderVolume: Schema.Attribute.Integer;
    Name: Schema.Attribute.String;
    Price: Schema.Attribute.Decimal;
    publishedAt: Schema.Attribute.DateTime;
    TaxPercent: Schema.Attribute.Decimal;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiNewsArticleCategoryNewsArticleCategory
  extends Struct.CollectionTypeSchema {
  collectionName: 'news_article_categories';
  info: {
    displayName: 'NewsArticleCategory';
    pluralName: 'news-article-categories';
    singularName: 'news-article-category';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    CategoryDescription: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    CategoryName: Schema.Attribute.String;
    CategoryTeaserText: Schema.Attribute.Text;
    ContentSections: Schema.Attribute.DynamicZone<
      ['blocks.simple-hero-section', 'blocks.text-columns-section']
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    FeatureTitle: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::news-article-category.news-article-category'
    > &
      Schema.Attribute.Private;
    news_articles: Schema.Attribute.Relation<
      'oneToMany',
      'api::news-article.news-article'
    >;
    publishedAt: Schema.Attribute.DateTime;
    Slug: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiNewsArticleTagNewsArticleTag
  extends Struct.CollectionTypeSchema {
  collectionName: 'news_article_tags';
  info: {
    displayName: 'NewsArticleTag';
    pluralName: 'news-article-tags';
    singularName: 'news-article-tag';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Label: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 3;
      }>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::news-article-tag.news-article-tag'
    > &
      Schema.Attribute.Private;
    news_articles: Schema.Attribute.Relation<
      'manyToMany',
      'api::news-article.news-article'
    >;
    publishedAt: Schema.Attribute.DateTime;
    TagBgColorHexCode: Schema.Attribute.String;
    TagColorHexCode: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiNewsArticleNewsArticle extends Struct.CollectionTypeSchema {
  collectionName: 'news_articles';
  info: {
    displayName: 'NewsArticle';
    pluralName: 'news-articles';
    singularName: 'news-article';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    category: Schema.Attribute.Relation<
      'manyToOne',
      'api::news-article-category.news-article-category'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    DateOfPublication: Schema.Attribute.Date;
    FeaturedArticle: Schema.Attribute.Boolean &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<false>;
    Headline: Schema.Attribute.String;
    Image: Schema.Attribute.Media<'images' | 'files'>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::news-article.news-article'
    > &
      Schema.Attribute.Private;
    news_article_tags: Schema.Attribute.Relation<
      'manyToMany',
      'api::news-article-tag.news-article-tag'
    >;
    NewsContentSections: Schema.Attribute.DynamicZone<
      [
        'blocks.text-columns-section',
        'blocks.teaser-text-with-image',
        'blocks.supplemental-document-group-section',
        'blocks.simple-cta-section',
        'blocks.rich-text-section',
        'blocks.image-gallery-section',
        'blocks.contact-group-section',
        'blocks.card-section',
        'blocks.detailed-image-gallery-section',
      ]
    >;
    publishedAt: Schema.Attribute.DateTime;
    SEO: Schema.Attribute.Component<'seo.seo', false>;
    Slug: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    SubHeadline: Schema.Attribute.String;
    TeaserText: Schema.Attribute.Text;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    VisibleFrom: Schema.Attribute.DateTime;
    VisibleTo: Schema.Attribute.DateTime;
  };
}

export interface ApiOrderItemOrderItem extends Struct.CollectionTypeSchema {
  collectionName: 'order_items';
  info: {
    displayName: 'OrderItem';
    pluralName: 'order-items';
    singularName: 'order-item';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    Amount: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Schema.Attribute.DefaultTo<1>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::order-item.order-item'
    > &
      Schema.Attribute.Private;
    merchandising_product: Schema.Attribute.Relation<
      'oneToOne',
      'api::merchandising-product.merchandising-product'
    >;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiOrderOrder extends Struct.CollectionTypeSchema {
  collectionName: 'orders';
  info: {
    displayName: 'Order';
    pluralName: 'orders';
    singularName: 'order';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    AdminNotes: Schema.Attribute.Text;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    CustomerNotes: Schema.Attribute.Text;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'api::order.order'> &
      Schema.Attribute.Private;
    OrderStatus: Schema.Attribute.Enumeration<
      ['ORDERED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELED']
    >;
    publishedAt: Schema.Attribute.DateTime;
    ShippingAddress: Schema.Attribute.Component<
      'personal.shipping-address',
      false
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiPagePage extends Struct.CollectionTypeSchema {
  collectionName: 'pages';
  info: {
    displayName: 'Page';
    pluralName: 'pages';
    singularName: 'page';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    ColorTheme: Schema.Attribute.Component<'layout.color-theme', false>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'api::page.page'> &
      Schema.Attribute.Private;
    LogoBackground: Schema.Attribute.Boolean &
      Schema.Attribute.DefaultTo<false>;
    publishedAt: Schema.Attribute.DateTime;
    Restriction: Schema.Attribute.Component<'permission.restriction', false>;
    Sections: Schema.Attribute.DynamicZone<
      [
        'blocks.hero-section-slide-show',
        'blocks.card-section',
        'blocks.rich-text-section',
        'blocks.supplemental-document-group-section',
        'blocks.teaser-text-with-image',
        'blocks.text-columns-section',
        'blocks.image-gallery-section',
        'blocks.simple-cta-section',
        'blocks.news-articles-section',
        'blocks.contact-group-section',
        'blocks.contact-mailer-section',
        'blocks.simple-hero-section',
        'blocks.document-bundle-section',
        'blocks.table-of-content-section',
        'blocks.champions-section',
        'blocks.passed-dogs-section',
        'blocks.detailed-image-gallery-section',
        'blocks.action-images-section',
        'blocks.black-board-section',
        'blocks.form-section',
        'blocks.md-text-section',
        'blocks.advent-calendar-section',
      ]
    >;
    SEO: Schema.Attribute.Component<'seo.seo', true>;
    slug: Schema.Attribute.String;
    title: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiPassedDogPassedDog extends Struct.CollectionTypeSchema {
  collectionName: 'passed_dogs';
  info: {
    displayName: 'PassedDog';
    pluralName: 'passed-dogs';
    singularName: 'passed-dog';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    Approved: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    Avatar: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    ClientIP: Schema.Attribute.String;
    Consent: Schema.Attribute.Boolean;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    DatePassed: Schema.Attribute.Date;
    DogName: Schema.Attribute.String;
    EMail: Schema.Attribute.Email;
    HealthInfo: Schema.Attribute.Text;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::passed-dog.passed-dog'
    > &
      Schema.Attribute.Private;
    Message: Schema.Attribute.Text;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    UserName: Schema.Attribute.String;
  };
}

export interface ApiPhotoboxImageCollectionPhotoboxImageCollection
  extends Struct.CollectionTypeSchema {
  collectionName: 'photobox_image_collections';
  info: {
    displayName: 'PhotoboxImageCollection';
    pluralName: 'photobox-image-collections';
    singularName: 'photobox-image-collection';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    CollectionDescription: Schema.Attribute.Text;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::photobox-image-collection.photobox-image-collection'
    > &
      Schema.Attribute.Private;
    Location: Schema.Attribute.String;
    photogapher: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    photos: Schema.Attribute.Relation<
      'oneToMany',
      'api::photobox-image.photobox-image'
    >;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiPhotoboxImagePhotoboxImage
  extends Struct.CollectionTypeSchema {
  collectionName: 'photobox_images';
  info: {
    displayName: 'PhotoboxImage';
    pluralName: 'photobox-images';
    singularName: 'photobox-image';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::photobox-image.photobox-image'
    > &
      Schema.Attribute.Private;
    origin: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    photobox_image_collection: Schema.Attribute.Relation<
      'manyToOne',
      'api::photobox-image-collection.photobox-image-collection'
    >;
    publishedAt: Schema.Attribute.DateTime;
    RenderedPersons: Schema.Attribute.Text;
    ReneredDogs: Schema.Attribute.Text;
    S3Path: Schema.Attribute.String;
    Thumbnail: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    UserMessage: Schema.Attribute.Text;
  };
}

export interface ApiPwaSettingPwaSetting extends Struct.SingleTypeSchema {
  collectionName: 'pwa_settings';
  info: {
    displayName: 'PWA Settings';
    pluralName: 'pwa-settings';
    singularName: 'pwa-setting';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::pwa-setting.pwa-setting'
    > &
      Schema.Attribute.Private;
    Mirgliedsantrag_HZD: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    Mitgliedsantrag_OG: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    VorlageAusschreibungAusstellung: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    VorlageAusschreibungKoerung: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    VorlageHdBeurteilung: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    VorlageSepaLastschriftmandat: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
  };
}

export interface ApiRegionalUnitRegionalUnit
  extends Struct.CollectionTypeSchema {
  collectionName: 'regional_units';
  info: {
    displayName: 'RegionalUnit';
    pluralName: 'regional-units';
    singularName: 'regional-unit';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    CEO: Schema.Attribute.Relation<'oneToOne', 'api::contact.contact'>;
    CEO2: Schema.Attribute.Relation<'oneToOne', 'api::contact.contact'>;
    CFO: Schema.Attribute.Relation<'oneToOne', 'api::contact.contact'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    local_cummunities: Schema.Attribute.Relation<
      'oneToMany',
      'api::local-cummunity.local-cummunity'
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::regional-unit.regional-unit'
    > &
      Schema.Attribute.Private;
    Name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    Secretary: Schema.Attribute.Relation<'oneToOne', 'api::contact.contact'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiSubscriptionSubscription
  extends Struct.CollectionTypeSchema {
  collectionName: 'subscriptions';
  info: {
    displayName: 'Subscription';
    pluralName: 'subscriptions';
    singularName: 'subscription';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    auth: Schema.Attribute.String & Schema.Attribute.Required;
    channels: Schema.Attribute.JSON;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    endpoint: Schema.Attribute.Text &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::subscription.subscription'
    > &
      Schema.Attribute.Private;
    p256dh: Schema.Attribute.Text & Schema.Attribute.Required;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiSupplementalDocumentGroupSupplementalDocumentGroup
  extends Struct.CollectionTypeSchema {
  collectionName: 'supplemental_document_groups';
  info: {
    displayName: 'SupplementalDocumentGroup';
    pluralName: 'supplemental-document-groups';
    singularName: 'supplemental-document-group';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::supplemental-document-group.supplemental-document-group'
    > &
      Schema.Attribute.Private;
    Name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    SortOrd: Schema.Attribute.Integer;
    supplemental_documents: Schema.Attribute.Relation<
      'manyToMany',
      'api::supplemental-document.supplemental-document'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiSupplementalDocumentSupplementalDocument
  extends Struct.CollectionTypeSchema {
  collectionName: 'supplemental_documents';
  info: {
    displayName: 'SupplementalDocument';
    pluralName: 'supplemental-documents';
    singularName: 'supplemental-document';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Description: Schema.Attribute.Blocks;
    DownloadDocument: Schema.Attribute.Media<'files', true>;
    ExternalLink: Schema.Attribute.String;
    ExternalLinkName: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::supplemental-document.supplemental-document'
    > &
      Schema.Attribute.Private;
    Name: Schema.Attribute.String & Schema.Attribute.Required;
    publishedAt: Schema.Attribute.DateTime;
    ShortId: Schema.Attribute.String;
    SortOrd: Schema.Attribute.Integer;
    supplemental_document_groups: Schema.Attribute.Relation<
      'manyToMany',
      'api::supplemental-document-group.supplemental-document-group'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    VisibilityEnd: Schema.Attribute.DateTime;
    VisibilityStart: Schema.Attribute.DateTime;
  };
}

export interface ApiUserGroupUserGroup extends Struct.CollectionTypeSchema {
  collectionName: 'user_groups';
  info: {
    displayName: 'UserGroup';
    pluralName: 'user-groups';
    singularName: 'user-group';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    key: Schema.Attribute.String & Schema.Attribute.Unique;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::user-group.user-group'
    > &
      Schema.Attribute.Private;
    Name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    users: Schema.Attribute.Relation<
      'manyToMany',
      'plugin::users-permissions.user'
    >;
  };
}

export interface PluginContentReleasesRelease
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_releases';
  info: {
    displayName: 'Release';
    pluralName: 'releases';
    singularName: 'release';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    actions: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::content-releases.release-action'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    failureReason: Schema.Attribute.Enumeration<
      ['missed_schedule', 'failed_before_upgrade']
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::content-releases.release'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    publishedAt: Schema.Attribute.DateTime;
    releaseCondition: Schema.Attribute.Enumeration<
      ['all_or_nothing', 'allow_partial']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'all_or_nothing'>;
    releasedAt: Schema.Attribute.DateTime;
    scheduledAt: Schema.Attribute.DateTime;
    status: Schema.Attribute.Enumeration<
      ['ready', 'blocked', 'failed', 'done', 'partial', 'empty']
    > &
      Schema.Attribute.Required;
    timezone: Schema.Attribute.String;
    totalPublishedEntries: Schema.Attribute.Integer;
    totalSkippedEntries: Schema.Attribute.Integer;
    totalUnpublishedEntries: Schema.Attribute.Integer;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginContentReleasesReleaseAction
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_release_actions';
  info: {
    displayName: 'Release Action';
    pluralName: 'release-actions';
    singularName: 'release-action';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    contentType: Schema.Attribute.String & Schema.Attribute.Required;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    entryDocumentId: Schema.Attribute.String;
    isEntryValid: Schema.Attribute.Boolean;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::content-releases.release-action'
    > &
      Schema.Attribute.Private;
    outcome: Schema.Attribute.Enumeration<
      [
        'published',
        'unpublished',
        'skipped_invalid',
        'skipped_not_approved',
        'skipped_error',
        'skipped_held',
        'skipped_missed',
      ]
    >;
    publishedAt: Schema.Attribute.DateTime;
    reason: Schema.Attribute.JSON;
    release: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::content-releases.release'
    >;
    type: Schema.Attribute.Enumeration<['publish', 'unpublish']> &
      Schema.Attribute.Required;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginEmailDesigner5EmailDesignerTemplate
  extends Struct.CollectionTypeSchema {
  collectionName: 'email-designer-templates';
  info: {
    description: 'This collection stores email templates created with the email designer.';
    displayName: 'Email Designer Templates';
    pluralName: 'email-designer-templates';
    singularName: 'email-designer-template';
  };
  options: {
    draftAndPublish: false;
    timestamps: true;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    bodyHtml: Schema.Attribute.Text;
    bodyText: Schema.Attribute.Text;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    design: Schema.Attribute.JSON;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::email-designer-5.email-designer-template'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    subject: Schema.Attribute.String;
    tags: Schema.Attribute.JSON;
    templateReferenceId: Schema.Attribute.Integer & Schema.Attribute.Unique;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    versions: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::email-designer-5.email-designer-template-version'
    >;
  };
}

export interface PluginEmailDesigner5EmailDesignerTemplateVersion
  extends Struct.CollectionTypeSchema {
  collectionName: 'email-designer-template-versions';
  info: {
    description: 'This collection keeps track of the changes made to the different templates.';
    displayName: 'Email Designer Template Versions';
    pluralName: 'email-designer-template-versions';
    singularName: 'email-designer-template-version';
  };
  options: {
    draftAndPublish: false;
    timestamps: true;
  };
  pluginOptions: {
    'content-manager': {
      visible: true;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    bodyHtml: Schema.Attribute.Text;
    bodyText: Schema.Attribute.Text;
    changedBy: Schema.Attribute.String;
    changeReason: Schema.Attribute.Text;
    changesSummary: Schema.Attribute.JSON;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    design: Schema.Attribute.JSON;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::email-designer-5.email-designer-template-version'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    subject: Schema.Attribute.String;
    tags: Schema.Attribute.JSON;
    templateId: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::email-designer-5.email-designer-template'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    versionNumber: Schema.Attribute.Integer;
  };
}

export interface PluginHzdPluginBreeder extends Struct.CollectionTypeSchema {
  collectionName: 'breeders';
  info: {
    displayName: 'Breeder';
    pluralName: 'breeders';
    singularName: 'breeder';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: true;
    };
  };
  attributes: {
    Address: Schema.Attribute.Component<'personal.address', false>;
    avatar: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    BreederEmail: Schema.Attribute.Email;
    BreederRole: Schema.Attribute.Enumeration<['B', 'S']> &
      Schema.Attribute.Required;
    BreedersIntroDraft: Schema.Attribute.Text;
    BreedersIntroduction: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    BreedersMessage: Schema.Attribute.Text;
    breedingLicenseSince: Schema.Attribute.Date;
    cBreederEmail: Schema.Attribute.Email;
    cId: Schema.Attribute.Integer;
    cPhone: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Disable: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    HasNoDogsAvailabe: Schema.Attribute.Boolean;
    InternalNotes: Schema.Attribute.Text;
    IsActive: Schema.Attribute.Boolean;
    isDirty: Schema.Attribute.Boolean;
    kennelName: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 200;
      }>;
    litters: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::hzd-plugin.litter'
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::hzd-plugin.breeder'
    > &
      Schema.Attribute.Private;
    owner_members: Schema.Attribute.Relation<
      'manyToMany',
      'plugin::users-permissions.user'
    >;
    Phone: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    Slug: Schema.Attribute.String & Schema.Attribute.Unique;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    WebsiteUrl: Schema.Attribute.String;
    WebsiteUrlDraft: Schema.Attribute.String;
  };
}

export interface PluginHzdPluginDog extends Struct.CollectionTypeSchema {
  collectionName: 'dogs';
  info: {
    displayName: 'Dog';
    pluralName: 'dogs';
    singularName: 'dog';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: true;
    };
  };
  attributes: {
    avatar: Schema.Attribute.Media<'images' | 'files'>;
    breeder: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::hzd-plugin.breeder'
    >;
    BreedSurvey: Schema.Attribute.Text;
    cBreederId: Schema.Attribute.Integer;
    cFertile: Schema.Attribute.Boolean;
    cId: Schema.Attribute.Integer & Schema.Attribute.Unique;
    color: Schema.Attribute.Enumeration<['S', 'SM', 'B']>;
    ColorCheck: Schema.Attribute.Boolean;
    cOwnerId: Schema.Attribute.Integer;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    cStudBookNumber: Schema.Attribute.String;
    cStudBookNumberFather: Schema.Attribute.String;
    cStudBookNumberMother: Schema.Attribute.String;
    dateOfBirth: Schema.Attribute.Date;
    dateOfDeath: Schema.Attribute.Date;
    Disabled: Schema.Attribute.Boolean;
    DogDocument: Schema.Attribute.Component<'breeding.dog-document', true>;
    DogOwnersMessage: Schema.Attribute.Text;
    Exhibitions: Schema.Attribute.Text;
    EyesCheck: Schema.Attribute.Boolean;
    father: Schema.Attribute.Relation<'oneToOne', 'plugin::hzd-plugin.dog'>;
    fullKennelName: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 500;
      }>;
    Genprofil: Schema.Attribute.Boolean;
    givenName: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 100;
      }>;
    HD: Schema.Attribute.Enumeration<['A1', 'A2', 'B1', 'B2']>;
    HeartCheck: Schema.Attribute.Boolean;
    Height: Schema.Attribute.Integer;
    Images: Schema.Attribute.Media<'images', true>;
    isDirty: Schema.Attribute.Boolean;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::hzd-plugin.dog'
    > &
      Schema.Attribute.Private;
    Location: Schema.Attribute.Component<'breeding.geo-location', false>;
    MemosDraft: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    MemosReleased: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultHtml';
        }
      >;
    microchipNo: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 30;
      }>;
    mother: Schema.Attribute.Relation<'oneToOne', 'plugin::hzd-plugin.dog'>;
    NonHzdOriginNote: Schema.Attribute.String;
    owner: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    publishedAt: Schema.Attribute.DateTime;
    sex: Schema.Attribute.Enumeration<['M', 'F']>;
    Slug: Schema.Attribute.String & Schema.Attribute.Unique;
    SOD1: Schema.Attribute.Enumeration<['N_N', 'N_DM', 'DM_DM']>;
    stuntLicenseSince: Schema.Attribute.Date;
    TikNotizen: Schema.Attribute.Text;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    withersHeight: Schema.Attribute.Integer;
  };
}

export interface PluginHzdPluginGeoLocation
  extends Struct.CollectionTypeSchema {
  collectionName: 'geo_locations';
  info: {
    displayName: 'GeoLocation';
    pluralName: 'geo-locations';
    singularName: 'geo-location';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    Key: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    lat: Schema.Attribute.Float;
    lng: Schema.Attribute.Float;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::hzd-plugin.geo-location'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginHzdPluginLitter extends Struct.CollectionTypeSchema {
  collectionName: 'litters';
  info: {
    displayName: 'Litter';
    pluralName: 'litters';
    singularName: 'litter';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: true;
    };
  };
  attributes: {
    AmountHB: Schema.Attribute.Component<'breeding.puppy-amount', false>;
    AmountHS: Schema.Attribute.Component<'breeding.puppy-amount', false>;
    AmountHSM: Schema.Attribute.Component<'breeding.puppy-amount', false>;
    AmountRB: Schema.Attribute.Component<'breeding.puppy-amount', false>;
    AmountRS: Schema.Attribute.Component<'breeding.puppy-amount', false>;
    AmountRSM: Schema.Attribute.Component<'breeding.puppy-amount', false>;
    breeder: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::hzd-plugin.breeder'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    dateOfBirth: Schema.Attribute.Date;
    DisplayName: Schema.Attribute.String;
    expectedDateOfBirth: Schema.Attribute.Date;
    LitterStatus: Schema.Attribute.Enumeration<
      ['Planned', 'Manted', 'Littered', 'Closed']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Planned'>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::hzd-plugin.litter'
    > &
      Schema.Attribute.Private;
    mother: Schema.Attribute.Relation<'oneToOne', 'plugin::hzd-plugin.dog'>;
    OrderLetter: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 1;
      }>;
    plannedDateOfBirth: Schema.Attribute.Date;
    publishedAt: Schema.Attribute.DateTime;
    PuppyImage: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    StatusMessage: Schema.Attribute.Text;
    StatusMessageDirtyFlag: Schema.Attribute.Boolean;
    StatusMessageDraft: Schema.Attribute.Text;
    stuntDog: Schema.Attribute.Relation<'oneToOne', 'plugin::hzd-plugin.dog'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginI18NLocale extends Struct.CollectionTypeSchema {
  collectionName: 'i18n_locale';
  info: {
    collectionName: 'locales';
    description: '';
    displayName: 'Locale';
    pluralName: 'locales';
    singularName: 'locale';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    code: Schema.Attribute.String & Schema.Attribute.Unique;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::i18n.locale'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.SetMinMax<
        {
          max: 50;
          min: 1;
        },
        number
      >;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginReviewWorkflowsWorkflow
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_workflows';
  info: {
    description: '';
    displayName: 'Workflow';
    name: 'Workflow';
    pluralName: 'workflows';
    singularName: 'workflow';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    contentTypes: Schema.Attribute.JSON &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'[]'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::review-workflows.workflow'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    publishedAt: Schema.Attribute.DateTime;
    stageRequiredToPublish: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::review-workflows.workflow-stage'
    >;
    stages: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::review-workflows.workflow-stage'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginReviewWorkflowsWorkflowStage
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_workflows_stages';
  info: {
    description: '';
    displayName: 'Stages';
    name: 'Workflow Stage';
    pluralName: 'workflow-stages';
    singularName: 'workflow-stage';
  };
  options: {
    draftAndPublish: false;
    version: '1.1.0';
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    color: Schema.Attribute.String & Schema.Attribute.DefaultTo<'#4945FF'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::review-workflows.workflow-stage'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String;
    permissions: Schema.Attribute.Relation<'manyToMany', 'admin::permission'>;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    workflow: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::review-workflows.workflow'
    >;
  };
}

export interface PluginStrapiIdentityEmailOtp
  extends Struct.CollectionTypeSchema {
  collectionName: 'email-otps';
  info: {
    displayName: 'Email OTP';
    pluralName: 'email-otps';
    singularName: 'email-otp';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    admin_user: Schema.Attribute.Relation<'oneToOne', 'admin::user'>;
    attempts: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<0>;
    code_hash: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Private;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    expires_at: Schema.Attribute.String & Schema.Attribute.Required;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::strapi-identity.email-otp'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    purpose: Schema.Attribute.Enumeration<['login', 'setup', 'disable']> &
      Schema.Attribute.DefaultTo<'login'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginStrapiIdentityMfaTemp
  extends Struct.CollectionTypeSchema {
  collectionName: 'mfa-temps';
  info: {
    displayName: 'MFA Temp';
    pluralName: 'mfa-temps';
    singularName: 'mfa-temp';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    admin_user: Schema.Attribute.Relation<'oneToOne', 'admin::user'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::strapi-identity.mfa-temp'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    secret: Schema.Attribute.String & Schema.Attribute.Private;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginStrapiIdentityMfaToken
  extends Struct.CollectionTypeSchema {
  collectionName: 'mfa-tokens';
  info: {
    displayName: 'MFA Token';
    pluralName: 'mfa-tokens';
    singularName: 'mfa-token';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    admin_user: Schema.Attribute.Relation<'oneToOne', 'admin::user'>;
    counter: Schema.Attribute.BigInteger & Schema.Attribute.DefaultTo<'0'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    digits: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<6>;
    enabled: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    failed_attempts: Schema.Attribute.Integer &
      Schema.Attribute.Private &
      Schema.Attribute.DefaultTo<0>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::strapi-identity.mfa-token'
    > &
      Schema.Attribute.Private;
    locked_until: Schema.Attribute.BigInteger & Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    recovery_codes: Schema.Attribute.JSON & Schema.Attribute.Private;
    secret: Schema.Attribute.String & Schema.Attribute.Private;
    type: Schema.Attribute.Enumeration<['totp', 'hotp', 'email']> &
      Schema.Attribute.DefaultTo<'totp'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginStrapiIdentityStrapiIdentityConfig
  extends Struct.SingleTypeSchema {
  collectionName: 'strapi-identity-config';
  info: {
    displayName: 'Strapi Identity Config';
    pluralName: 'strapi-identity-configs';
    singularName: 'strapi-identity-config';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    email_enabled: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    enabled: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    enforce: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    from_email: Schema.Attribute.String & Schema.Attribute.DefaultTo<''>;
    from_name: Schema.Attribute.String & Schema.Attribute.DefaultTo<''>;
    issuer: Schema.Attribute.String & Schema.Attribute.DefaultTo<'Strapi'>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::strapi-identity.strapi-identity-config'
    > &
      Schema.Attribute.Private;
    message: Schema.Attribute.Text & Schema.Attribute.DefaultTo<''>;
    publishedAt: Schema.Attribute.DateTime;
    response_email: Schema.Attribute.String & Schema.Attribute.DefaultTo<''>;
    subject: Schema.Attribute.String & Schema.Attribute.DefaultTo<''>;
    text: Schema.Attribute.Text & Schema.Attribute.DefaultTo<''>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginUploadFile extends Struct.CollectionTypeSchema {
  collectionName: 'files';
  info: {
    description: '';
    displayName: 'File';
    pluralName: 'files';
    singularName: 'file';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    alternativeText: Schema.Attribute.Text;
    caption: Schema.Attribute.Text;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    ext: Schema.Attribute.String;
    focalPoint: Schema.Attribute.JSON;
    folder: Schema.Attribute.Relation<'manyToOne', 'plugin::upload.folder'> &
      Schema.Attribute.Private;
    folderPath: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Private &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    formats: Schema.Attribute.JSON;
    hash: Schema.Attribute.String & Schema.Attribute.Required;
    height: Schema.Attribute.Integer;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::upload.file'
    > &
      Schema.Attribute.Private;
    mime: Schema.Attribute.String & Schema.Attribute.Required;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    previewUrl: Schema.Attribute.Text;
    provider: Schema.Attribute.String & Schema.Attribute.Required;
    provider_metadata: Schema.Attribute.JSON;
    publishedAt: Schema.Attribute.DateTime;
    related: Schema.Attribute.Relation<'morphToMany'>;
    size: Schema.Attribute.Decimal & Schema.Attribute.Required;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    url: Schema.Attribute.Text & Schema.Attribute.Required;
    width: Schema.Attribute.Integer;
  };
}

export interface PluginUploadFolder extends Struct.CollectionTypeSchema {
  collectionName: 'upload_folders';
  info: {
    displayName: 'Folder';
    pluralName: 'folders';
    singularName: 'folder';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    children: Schema.Attribute.Relation<'oneToMany', 'plugin::upload.folder'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    files: Schema.Attribute.Relation<'oneToMany', 'plugin::upload.file'>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::upload.folder'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    parent: Schema.Attribute.Relation<'manyToOne', 'plugin::upload.folder'>;
    path: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    pathId: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginUsersPermissionsPermission
  extends Struct.CollectionTypeSchema {
  collectionName: 'up_permissions';
  info: {
    description: '';
    displayName: 'Permission';
    name: 'permission';
    pluralName: 'permissions';
    singularName: 'permission';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String & Schema.Attribute.Required;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.permission'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    role: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.role'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginUsersPermissionsRole
  extends Struct.CollectionTypeSchema {
  collectionName: 'up_roles';
  info: {
    description: '';
    displayName: 'Role';
    name: 'role';
    pluralName: 'roles';
    singularName: 'role';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String;
    localCommunity: Schema.Attribute.Relation<
      'oneToOne',
      'api::local-cummunity.local-cummunity'
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.role'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 3;
      }>;
    permissions: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.permission'
    >;
    publishedAt: Schema.Attribute.DateTime;
    regionalUnit: Schema.Attribute.Relation<
      'oneToOne',
      'api::regional-unit.regional-unit'
    >;
    type: Schema.Attribute.String & Schema.Attribute.Unique;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    users: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.user'
    >;
  };
}

export interface PluginUsersPermissionsUser
  extends Struct.CollectionTypeSchema {
  collectionName: 'up_users';
  info: {
    description: '';
    displayName: 'User';
    name: 'user';
    pluralName: 'users';
    singularName: 'user';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    address1: Schema.Attribute.String;
    address2: Schema.Attribute.String;
    blocked: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    breeders: Schema.Attribute.Relation<
      'manyToMany',
      'plugin::hzd-plugin.breeder'
    >;
    cancellationDueDate: Schema.Attribute.Date;
    cancellationOn: Schema.Attribute.Date;
    cEmail: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 255;
      }>;
    cFlagAccess: Schema.Attribute.Boolean;
    cId: Schema.Attribute.Integer & Schema.Attribute.Unique;
    city: Schema.Attribute.String;
    confirmationToken: Schema.Attribute.String & Schema.Attribute.Private;
    confirmed: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    countryCode: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 2;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    dateOfBirth: Schema.Attribute.Date;
    dateOfDeath: Schema.Attribute.Date;
    deckrueden_info: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::hzd-plugin.breeder'
    >;
    DisplayName: Schema.Attribute.String;
    email: Schema.Attribute.Email &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 6;
      }>;
    firstName: Schema.Attribute.String;
    forms: Schema.Attribute.Relation<'manyToMany', 'api::form.form'>;
    lastName: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.user'
    > &
      Schema.Attribute.Private;
    locationLat: Schema.Attribute.Float;
    locationLng: Schema.Attribute.Float;
    membershipNumber: Schema.Attribute.Integer & Schema.Attribute.Unique;
    memberSince: Schema.Attribute.Date;
    password: Schema.Attribute.Password &
      Schema.Attribute.Private &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 6;
      }>;
    phone: Schema.Attribute.String;
    provider: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    publishMyData: Schema.Attribute.Boolean;
    region: Schema.Attribute.Enumeration<
      ['Nord', 'Ost', 'Mitte', 'West', 'S\u00FCd']
    >;
    resetPasswordToken: Schema.Attribute.String & Schema.Attribute.Private;
    role: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.role'
    >;
    sex: Schema.Attribute.Enumeration<['M', 'F']>;
    title: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    user_groups: Schema.Attribute.Relation<
      'manyToMany',
      'api::user-group.user-group'
    >;
    username: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 3;
      }>;
    zip: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 5;
      }>;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ContentTypeSchemas {
      'admin::api-token': AdminApiToken;
      'admin::api-token-permission': AdminApiTokenPermission;
      'admin::audit-log': AdminAuditLog;
      'admin::permission': AdminPermission;
      'admin::role': AdminRole;
      'admin::session': AdminSession;
      'admin::transfer-token': AdminTransferToken;
      'admin::transfer-token-permission': AdminTransferTokenPermission;
      'admin::user': AdminUser;
      'api::advent-calendar.advent-calendar': ApiAdventCalendarAdventCalendar;
      'api::announcement.announcement': ApiAnnouncementAnnouncement;
      'api::author.author': ApiAuthorAuthor;
      'api::black-board.black-board': ApiBlackBoardBlackBoard;
      'api::calendar-entry.calendar-entry': ApiCalendarEntryCalendarEntry;
      'api::calendar.calendar': ApiCalendarCalendar;
      'api::champion.champion': ApiChampionChampion;
      'api::contact-group.contact-group': ApiContactGroupContactGroup;
      'api::contact.contact': ApiContactContact;
      'api::cs-dog.cs-dog': ApiCsDogCsDog;
      'api::cs-member.cs-member': ApiCsMemberCsMember;
      'api::form-instance.form-instance': ApiFormInstanceFormInstance;
      'api::form.form': ApiFormForm;
      'api::gallery-image.gallery-image': ApiGalleryImageGalleryImage;
      'api::global-layout.global-layout': ApiGlobalLayoutGlobalLayout;
      'api::hzd-form-definition.hzd-form-definition': ApiHzdFormDefinitionHzdFormDefinition;
      'api::hzd-form-instance.hzd-form-instance': ApiHzdFormInstanceHzdFormInstance;
      'api::hzd-setting.hzd-setting': ApiHzdSettingHzdSetting;
      'api::local-cummunity.local-cummunity': ApiLocalCummunityLocalCummunity;
      'api::merchandising-product.merchandising-product': ApiMerchandisingProductMerchandisingProduct;
      'api::news-article-category.news-article-category': ApiNewsArticleCategoryNewsArticleCategory;
      'api::news-article-tag.news-article-tag': ApiNewsArticleTagNewsArticleTag;
      'api::news-article.news-article': ApiNewsArticleNewsArticle;
      'api::order-item.order-item': ApiOrderItemOrderItem;
      'api::order.order': ApiOrderOrder;
      'api::page.page': ApiPagePage;
      'api::passed-dog.passed-dog': ApiPassedDogPassedDog;
      'api::photobox-image-collection.photobox-image-collection': ApiPhotoboxImageCollectionPhotoboxImageCollection;
      'api::photobox-image.photobox-image': ApiPhotoboxImagePhotoboxImage;
      'api::pwa-setting.pwa-setting': ApiPwaSettingPwaSetting;
      'api::regional-unit.regional-unit': ApiRegionalUnitRegionalUnit;
      'api::subscription.subscription': ApiSubscriptionSubscription;
      'api::supplemental-document-group.supplemental-document-group': ApiSupplementalDocumentGroupSupplementalDocumentGroup;
      'api::supplemental-document.supplemental-document': ApiSupplementalDocumentSupplementalDocument;
      'api::user-group.user-group': ApiUserGroupUserGroup;
      'plugin::content-releases.release': PluginContentReleasesRelease;
      'plugin::content-releases.release-action': PluginContentReleasesReleaseAction;
      'plugin::email-designer-5.email-designer-template': PluginEmailDesigner5EmailDesignerTemplate;
      'plugin::email-designer-5.email-designer-template-version': PluginEmailDesigner5EmailDesignerTemplateVersion;
      'plugin::hzd-plugin.breeder': PluginHzdPluginBreeder;
      'plugin::hzd-plugin.dog': PluginHzdPluginDog;
      'plugin::hzd-plugin.geo-location': PluginHzdPluginGeoLocation;
      'plugin::hzd-plugin.litter': PluginHzdPluginLitter;
      'plugin::i18n.locale': PluginI18NLocale;
      'plugin::review-workflows.workflow': PluginReviewWorkflowsWorkflow;
      'plugin::review-workflows.workflow-stage': PluginReviewWorkflowsWorkflowStage;
      'plugin::strapi-identity.email-otp': PluginStrapiIdentityEmailOtp;
      'plugin::strapi-identity.mfa-temp': PluginStrapiIdentityMfaTemp;
      'plugin::strapi-identity.mfa-token': PluginStrapiIdentityMfaToken;
      'plugin::strapi-identity.strapi-identity-config': PluginStrapiIdentityStrapiIdentityConfig;
      'plugin::upload.file': PluginUploadFile;
      'plugin::upload.folder': PluginUploadFolder;
      'plugin::users-permissions.permission': PluginUsersPermissionsPermission;
      'plugin::users-permissions.role': PluginUsersPermissionsRole;
      'plugin::users-permissions.user': PluginUsersPermissionsUser;
    }
  }
}
