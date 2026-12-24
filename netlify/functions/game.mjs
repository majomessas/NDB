import { getStore } from '@netlify/blobs';
import { handleRoom } from '../../src/room-api.mjs';

export default async function game(req) {
  const store=getStore('noche-de-bardo-rooms');
  return handleRoom(req,store);
}
