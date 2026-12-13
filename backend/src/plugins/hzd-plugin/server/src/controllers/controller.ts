import type { Core } from '@strapi/strapi';

const controller = ({ strapi }: { strapi: Core.Strapi }): Record<string, any> => ({
  index(ctx: any) {
    ctx.body = strapi
      .plugin('hzd-plugin')
      // the name of the service file & the method.
      .service('service')
      .getWelcomeMessage();
  },

  async tikReport(ctx: any) {
    const report = await strapi
      .plugin('hzd-plugin')
      .service('tik-report')
      .createAndSend();
    ctx.type = 'text/html; charset=utf-8';
    ctx.set(
      'Content-Disposition',
      `attachment; filename="${report.fileName}"`,
    );
    ctx.set('X-Tik-Report-Email', report.emailStatus);
    if (report.recipient) {
      ctx.set('X-Tik-Report-Recipient', report.recipient);
    }
    ctx.body = report.html;
  },
});

export default controller;
