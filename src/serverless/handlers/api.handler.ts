import type { APIGatewayProxyEvent, Context } from 'aws-lambda';
import serverless from 'serverless-http';
import { createApp } from '../../app.js';
import { ensureLambdaContext } from '../lambda-context.js';

let httpHandler: ReturnType<typeof serverless> | null = null;

export const handler = async (event: APIGatewayProxyEvent, context: Context) => {
  await ensureLambdaContext();
  context.callbackWaitsForEmptyEventLoop = false;

  if (!httpHandler) {
    httpHandler = serverless(createApp());
  }

  return httpHandler(event, context);
};
