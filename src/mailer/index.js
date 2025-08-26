/* eslint-disable no-console */
import path from 'path';
import config from 'config';
import Email from 'email-templates';

const email = new Email({
  message: {
    from: config.mailer.from,
  },
  send: true,
  transport: config.mailer.transport,
  preview: false,
  views: {
    options: {
      extension: 'ejs',
    },
  },
  juiceResources: {
    webResources: {
      relativeTo: path.resolve('emails'),
    },
  },
});

export const sendEmail = async ({ to, attachments, template, locals }) => {
  await email.send({
    template,
    message: {
      to,
      attachments,
    },
    locals,
  });
};

const previewEmail = new Email({
  views: {
    options: {
      extension: 'ejs',
    },
  },
  juiceResources: {
    webResources: {
      relativeTo: path.resolve('emails'),
    },
  },
});

export const previewEmailTemplate = async (template, locals) => {
  try {
    const html = await previewEmail.render(`${template}/html`, locals);
    console.log(`Preview for template ${template}:`, html);
    return html;
  } catch (error) {
    console.error(`Failed to preview email template ${template}:`, error);
    throw error; // Re-throw the error for further handling if needed
  }
};
